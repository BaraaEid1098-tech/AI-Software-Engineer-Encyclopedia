using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using ShopCore.Infrastructure.Ai;
using DotNet.Testcontainers.Builders;
using Testcontainers.PostgreSql;
using Testcontainers.Redis;

namespace ShopCore.IntegrationTests;

/// <summary>A real PostgreSQL and a real Redis, thrown away after the tests. Only the Python service is faked.</summary>
public sealed class ShopFixture : WebApplicationFactory<Program>, IAsyncLifetime
{
    private readonly PostgreSqlContainer _postgres = new PostgreSqlBuilder("pgvector/pgvector:pg17")
        .WithResourceMapping(DirectoryPath.Of(Path.Combine(Root(), "db", "migrations")), DirectoryPath.Of("/db/migrations/"))
        .WithResourceMapping(DirectoryPath.Of(Path.Combine(Root(), "db", "seed")), DirectoryPath.Of("/db/seed/")).Build();
    private readonly RedisContainer _redis = new RedisBuilder("redis:7-alpine").Build();
    public string AdminDb => _postgres.GetConnectionString();
    public string AppDb => new NpgsqlConnectionStringBuilder(AdminDb) { Username = "shopcore_app", Password = "test-app" }.ToString();

    public async Task InitializeAsync()
    {
        await Task.WhenAll(_postgres.StartAsync(), _redis.StartAsync());
        // The same files, in the same order, as db/migrate.sh.
        var result = await _postgres.ExecAsync(["bash", "-c",
            "set -e; for f in /db/migrations/*.sql /db/seed/*.sql; do psql -U postgres -v ON_ERROR_STOP=1 -v app_password=test-app -v worker_password=test-worker -q -1 -f $f; done"]);
        if (result.ExitCode != 0) throw new InvalidOperationException(result.Stderr);
        await SqlAsync("""
            INSERT INTO chunks (id, tenant_id, document_id, ordinal, heading, content, model, embedding)
            SELECT gen_random_uuid(), tenant_id, id, 0, title, left(body, 400), 'test', ('[1' || repeat(',0', 383) || ']')::vector FROM documents
            """);
    }

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("ConnectionStrings:Postgres", AppDb);
        builder.UseSetting("ConnectionStrings:Redis", _redis.GetConnectionString());
        builder.UseSetting("AiWorker:Url", "http://worker.test");
        builder.UseSetting("Auth:SigningKey", "integration-tests-only-key-0123456789");
        builder.UseSetting("Limits:AuthPerMinute", "1000");
        builder.UseSetting("Limits:AiPerMinute", "1000");
        builder.ConfigureServices(s => s.AddHttpClient<AiWorkerClient>().ConfigurePrimaryHttpMessageHandler(() => new FakeWorker()));
    }

    public async Task<HttpClient> LoginAsync(string who, string tenant = "nakheel")
    {
        var client = CreateClient(new() { BaseAddress = new Uri("https://localhost"), HandleCookies = true });
        var reply = await client.PostAsJsonAsync("/api/v1/auth/login", new { tenant, email = $"{who}@{tenant}.test", password = "Demo-pass-2026" });
        reply.EnsureSuccessStatusCode();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", (await JsonAsync(reply)).GetProperty("accessToken").GetString());
        return client;
    }

    public static async Task<JsonElement> JsonAsync(HttpResponseMessage reply) => await reply.Content.ReadFromJsonAsync<JsonElement>();

    public async Task<object?> SqlAsync(string sql)
    {
        await using var db = NpgsqlDataSource.Create(AdminDb);
        await using var command = db.CreateCommand(sql);
        return await command.ExecuteScalarAsync();
    }

    async Task IAsyncLifetime.DisposeAsync()
    {
        await base.DisposeAsync();
        await Task.WhenAll(_postgres.DisposeAsync().AsTask(), _redis.DisposeAsync().AsTask());
    }

    private static string Root()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (!File.Exists(Path.Combine(folder.FullName, "ShopCore.slnx"))) folder = folder.Parent!;
        return folder.FullName;
    }

    private sealed class FakeWorker : HttpMessageHandler
    {
        protected override async Task<HttpResponseMessage> SendAsync(HttpRequestMessage request, CancellationToken ct)
        {
            var body = JsonDocument.Parse(await request.Content!.ReadAsStringAsync(ct)).RootElement;
            object reply = request.RequestUri!.AbsolutePath switch
            {
                "/embed" => new { vectors = new[] { Enumerable.Range(0, 384).Select(i => i == 0 ? 1f : 0f) } },
                "/rerank" => new { scores = body.GetProperty("passages").EnumerateArray().Select(p => p.GetString()!.Contains("مدة الإرجاع") ? 0.9 : 0.1) },
                _ => new { intent = "policy_question", confidence = 0.99 },
            };
            return new HttpResponseMessage(HttpStatusCode.OK) { Content = JsonContent.Create(reply) };
        }
    }
}
