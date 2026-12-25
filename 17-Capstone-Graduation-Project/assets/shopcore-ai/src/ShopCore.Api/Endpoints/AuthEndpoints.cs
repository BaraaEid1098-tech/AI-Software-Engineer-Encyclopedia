using Microsoft.AspNetCore.Mvc;
using ShopCore.Api.Auth;
using ShopCore.Application;

namespace ShopCore.Api.Endpoints;

public static class AuthEndpoints
{
    private const string Cookie = "shopcore_refresh";
    private const string CookiePath = "/api/v1/auth";
    public sealed record LoginRequest(string Tenant, string Email, string Password);

    public static void MapAuth(this RouteGroupBuilder api)
    {
        var auth = api.MapGroup("/auth").AllowAnonymous().RequireRateLimiting("auth");

        auth.MapPost("/login", async (LoginRequest r, AuthService service, HttpContext http, AuthOptions options, CancellationToken ct) =>
        {
            if (r.Tenant is not { Length: > 0 and < 50 } || r.Email is not { Length: > 0 and < 200 } || r.Password is not { Length: > 0 and < 200 })
                throw new AppException(400, "bad_login", "اكتب المتجر والبريد وكلمة المرور.");
            var (session, refresh) = await service.LoginAsync(r.Tenant, r.Email, r.Password, ct);
            SetCookie(http, refresh, options);
            return Results.Ok(session);
        });

        // Browsers do not let another site add this header without CORS permission, so a forged form cannot refresh.
        auth.MapPost("/refresh", async ([FromHeader(Name = "X-Requested-With")] string? marker, AuthService service, HttpContext http, AuthOptions options, CancellationToken ct) =>
        {
            if (marker != "shopcore") throw new AppException(400, "missing_header", "الطلب ناقص.");
            var (session, refresh) = await service.RefreshAsync(http.Request.Cookies[Cookie], ct);
            SetCookie(http, refresh, options);
            return Results.Ok(session);
        });

        auth.MapPost("/logout", async (AuthService service, HttpContext http, CancellationToken ct) =>
        {
            await service.LogoutAsync(http.Request.Cookies[Cookie], ct);
            http.Response.Cookies.Delete(Cookie, new CookieOptions { Path = CookiePath });
            return Results.NoContent();
        });
    }

    private static void SetCookie(HttpContext http, string token, AuthOptions options) =>
        http.Response.Cookies.Append(Cookie, token, new CookieOptions
        {
            HttpOnly = true, SameSite = SameSiteMode.Strict, Secure = http.Request.IsHttps, Path = CookiePath,
            MaxAge = TimeSpan.FromDays(options.RefreshDays),
        });
}
