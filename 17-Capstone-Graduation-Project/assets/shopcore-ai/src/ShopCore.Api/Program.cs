using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.IdentityModel.Tokens;
using Npgsql;
using OpenTelemetry.Metrics;
using OpenTelemetry.Resources;
using OpenTelemetry.Trace;
using ShopCore.Api.Auth;
using ShopCore.Api.Endpoints;
using ShopCore.Api.Realtime;
using ShopCore.Application;
using ShopCore.Domain;
using ShopCore.Infrastructure;
using StackExchange.Redis;

var builder = WebApplication.CreateBuilder(args);
var config = builder.Configuration;
builder.WebHost.ConfigureKestrel(k => k.Limits.MaxRequestBodySize = 1_000_000); // one megabyte is plenty for JSON

// 1. The shop itself
builder.Services.AddShopCore(config);
builder.Services.AddSingleton(_ => NpgsqlDataSource.Create(config["ConnectionStrings:Postgres"]!));
builder.Services.AddHostedService<OutboxNotifier>();
builder.Services.AddHostedService<ReservationSweeper>();
builder.Services.AddSignalR();
builder.Services.AddHttpContextAccessor();
builder.Services.AddMcpServer().WithHttpTransport(o => o.Stateless = true).WithTools<ShopTools>();

// 2. Who are you?
var auth = config.GetSection("Auth").Get<AuthOptions>() ?? new AuthOptions();
var key = auth.Key(); // stops the program now if the key is missing or short
builder.Services.AddSingleton(auth);
builder.Services.AddSingleton<AuthService>();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o =>
{
    o.MapInboundClaims = false;
    o.TokenValidationParameters = new TokenValidationParameters
    {
        ValidIssuer = auth.Issuer, ValidAudience = auth.Audience, IssuerSigningKey = key,
        ValidAlgorithms = [SecurityAlgorithms.HmacSha256], ClockSkew = TimeSpan.FromSeconds(30), RoleClaimType = "role",
    };
    // Browsers cannot add headers to a WebSocket, so SignalR sends the token in the address, for this path only.
    o.Events = new JwtBearerEvents
    {
        OnMessageReceived = c =>
        {
            if (c.HttpContext.Request.Path.StartsWithSegments("/hubs")) c.Token = c.Request.Query["access_token"];
            return Task.CompletedTask;
        },
    };
});
builder.Services.AddAuthorization(o => o.FallbackPolicy = o.DefaultPolicy); // closed unless a route opens itself

// 3. How often?
builder.Services.AddRateLimiter(o =>
{
    static RateLimitPartition<string> PerMinute(string who, int permits) => RateLimitPartition.GetSlidingWindowLimiter(who,
        _ => new SlidingWindowRateLimiterOptions { PermitLimit = permits, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 6 });
    o.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    o.AddPolicy("auth", http => PerMinute($"ip:{http.Connection.RemoteIpAddress}", config.GetValue("Limits:AuthPerMinute", 10)));
    o.AddPolicy("ai", http => PerMinute($"user:{http.User.FindFirst("sub")?.Value}", config.GetValue("Limits:AiPerMinute", 20)));
    o.GlobalLimiter = PartitionedRateLimiter.Create<HttpContext, string>(http =>
        http.User.FindFirst("tid")?.Value is { } tenant ? PerMinute($"tenant:{tenant}", config.GetValue("Limits:TenantPerMinute", 3000)) : RateLimitPartition.GetNoLimiter("anonymous"));
});

// 4. What happened?
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddOpenTelemetry()
    .ConfigureResource(r => r.AddService("shopcore-api"))
    .WithTracing(t =>
    {
        t.AddSource(Telemetry.Name).AddAspNetCoreInstrumentation(o => o.Filter = c => !c.Request.Path.StartsWithSegments("/health"))
            .AddHttpClientInstrumentation().AddNpgsql();
        if (config["Otel:TracesUrl"] is { Length: > 0 } url) t.AddOtlpExporter(o => { o.Endpoint = new Uri(url); o.Protocol = OpenTelemetry.Exporter.OtlpExportProtocol.HttpProtobuf; });
    })
    .WithMetrics(m =>
    {
        m.AddMeter(Telemetry.Name).AddAspNetCoreInstrumentation().AddRuntimeInstrumentation();
        if (config["Otel:MetricsUrl"] is { Length: > 0 } url) m.AddOtlpExporter(o => { o.Endpoint = new Uri(url); o.Protocol = OpenTelemetry.Exporter.OtlpExportProtocol.HttpProtobuf; });
    });

var app = builder.Build();

// nginx sits in front of us in the same private network, and it is the only one that can reach this port.
var proxy = new ForwardedHeadersOptions { ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto, ForwardLimit = 1 };
if (config.GetValue("TrustProxy", false)) { proxy.KnownIPNetworks.Clear(); proxy.KnownProxies.Clear(); }
app.UseForwardedHeaders(proxy);

// Every error leaves in one shape, with a trace id, and without a stack trace.
app.UseExceptionHandler(new ExceptionHandlerOptions
{
    // "Out of stock" is a normal answer, not a crash. Only real surprises go to the error log.
    SuppressDiagnosticsCallback = c => c.Exception is AppException or DomainException or BadHttpRequestException,
    ExceptionHandler = async http =>
    {
        var (status, code, text) = http.Features.Get<IExceptionHandlerFeature>()?.Error switch
        {
            AppException e => (e.Status, e.Code, e.Message),
            DomainException e => (409, e.Code, e.Message),
            BadHttpRequestException e => (e.StatusCode, "bad_request", "الطلب غير صالح."),
            _ => (500, "unexpected", "حدث خطأ غير متوقع. جرّب بعد قليل."),
        };
        await Results.Problem(statusCode: status, title: text, extensions: new Dictionary<string, object?> { ["code"] = code }).ExecuteAsync(http);
    },
});
app.UseStatusCodePages();
app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();

var api = app.MapGroup("/api/v1");
api.MapAuth();
api.MapShop();
api.MapAsk();
api.MapAdmin();
app.MapHub<NotificationsHub>("/hubs/notifications");
app.MapMcp("/mcp");
if (app.Environment.IsDevelopment()) app.MapOpenApi().AllowAnonymous();

// Live: the process answers. Ready: it can really serve, so send it traffic.
app.MapGet("/health/live", () => Results.Ok(new { status = "live" })).AllowAnonymous();
app.MapGet("/health/ready", async (NpgsqlDataSource database, IConnectionMultiplexer redis, CancellationToken ct) =>
{
    try
    {
        await using var command = database.CreateCommand("SELECT 1");
        await command.ExecuteScalarAsync(ct);
        return Results.Ok(new { status = "ready", cache = redis.IsConnected ? "up" : "down" });
    }
    catch (NpgsqlException) { return Results.Json(new { status = "database_down" }, statusCode: 503); }
}).AllowAnonymous();

app.Run();

public partial class Program; // lets the integration tests start this exact program
