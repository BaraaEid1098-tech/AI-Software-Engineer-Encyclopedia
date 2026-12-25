using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using ShopCore.Application;
using ShopCore.Infrastructure.Data;

namespace ShopCore.Api.Auth;

public sealed class AuthOptions
{
    public string SigningKey { get; set; } = "";
    public string Issuer { get; set; } = "shopcore";
    public string Audience { get; set; } = "shopcore-web";
    public int AccessMinutes { get; set; } = 15;
    public int RefreshDays { get; set; } = 14;

    public SymmetricSecurityKey Key() => SigningKey.Length >= 32
        ? new SymmetricSecurityKey(Encoding.UTF8.GetBytes(SigningKey))
        : throw new InvalidOperationException("Auth:SigningKey must have at least 32 characters.");
}

public sealed record Session(string AccessToken, int ExpiresInSeconds, string Name, string Role);

/// <summary>
/// Two tokens. The access token is short and lives in memory. The refresh token is long, lives in an HttpOnly cookie,
/// and works once: using an old one means it was copied, so the whole family is cancelled.
/// </summary>
public sealed class AuthService(IDbContextFactory<ShopDb> factory, TenantDb tenantDb, AuthOptions options, TimeProvider clock)
{
    private static readonly PasswordHasher<UserRow> Hasher = new();
    private static readonly string DummyHash = Hasher.HashPassword(new UserRow(), Guid.NewGuid().ToString());

    public async Task<(Session Session, string RefreshToken)> LoginAsync(string tenantSlug, string email, string password, CancellationToken ct)
    {
        await using var db = await factory.CreateDbContextAsync(ct);
        var tenant = await db.Database.SqlQuery<Guid?>($"SELECT tenant_id_for_slug({tenantSlug.Trim().ToLowerInvariant()}) AS \"Value\"").SingleAsync(ct);
        var normalized = email.Trim().ToLowerInvariant();
        var user = tenant is null ? null : await tenantDb.RunAsync(tenant.Value,
            d => d.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Email == normalized && u.ErasedAt == null, ct), ct);

        // Check a hash even when the user does not exist, so the answer takes the same time.
        var check = Hasher.VerifyHashedPassword(user ?? new UserRow(), user?.PasswordHash ?? DummyHash, password);
        if (user is null || check == PasswordVerificationResult.Failed)
            throw new AppException(401, "bad_login", "بيانات الدخول غير صحيحة.");

        var refresh = await tenantDb.RunAsync(user.TenantId, d => IssueAsync(d, user, Guid.NewGuid(), ct), ct);
        return (CreateSession(user), refresh);
    }

    public async Task<(Session Session, string RefreshToken)> RefreshAsync(string? cookie, CancellationToken ct)
    {
        var (tenant, hash) = Parse(cookie);
        var result = await tenantDb.RunAsync(tenant, async db =>
        {
            // The lock makes two tabs take turns; the second one then sees used_at.
            await db.Database.ExecuteSqlAsync($"SELECT 1 FROM refresh_tokens WHERE token_hash = {hash} FOR UPDATE", ct);
            var row = await db.RefreshTokens.SingleOrDefaultAsync(t => t.TokenHash == hash, ct);
            var now = clock.GetUtcNow();
            if (row is null || row.RevokedAt is not null || row.ExpiresAt <= now) return default;
            if (row.UsedAt is not null)
            {
                await db.RefreshTokens.Where(t => t.FamilyId == row.FamilyId).ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, now), ct);
                await db.AuditAsync(tenant, row.UserId, "auth.refresh_reused", $"user:{row.UserId}", new { row.FamilyId }, ct);
                return default; // return, not throw: the cancellation must be committed
            }
            var user = await db.Users.SingleOrDefaultAsync(u => u.Id == row.UserId && u.ErasedAt == null, ct);
            if (user is null) return default;
            row.UsedAt = now;
            return (User: user, Refresh: await IssueAsync(db, user, row.FamilyId, ct));
        }, ct);
        return result.User is null
            ? throw new AppException(401, "bad_refresh", "انتهت الجلسة. سجّل الدخول من جديد.")
            : (CreateSession(result.User), result.Refresh);
    }

    public async Task LogoutAsync(string? cookie, CancellationToken ct)
    {
        if (string.IsNullOrEmpty(cookie)) return;
        var (tenant, hash) = Parse(cookie);
        var now = clock.GetUtcNow();
        await tenantDb.RunAsync(tenant, async db =>
        {
            var family = await db.RefreshTokens.Where(t => t.TokenHash == hash).Select(t => (Guid?)t.FamilyId).SingleOrDefaultAsync(ct);
            await db.RefreshTokens.Where(t => t.FamilyId == family).ExecuteUpdateAsync(s => s.SetProperty(t => t.RevokedAt, now), ct);
        }, ct);
    }

    private async Task<string> IssueAsync(ShopDb db, UserRow user, Guid family, CancellationToken ct)
    {
        var token = $"{user.TenantId:N}.{Convert.ToHexString(RandomNumberGenerator.GetBytes(32))}";
        db.RefreshTokens.Add(new RefreshTokenRow
        {
            Id = Guid.CreateVersion7(), TenantId = user.TenantId, UserId = user.Id, FamilyId = family,
            TokenHash = Hash(token), ExpiresAt = clock.GetUtcNow().AddDays(options.RefreshDays),
        });
        await db.SaveChangesAsync(ct);
        return token; // the database keeps only the hash
    }

    private Session CreateSession(UserRow user)
    {
        var now = clock.GetUtcNow().UtcDateTime;
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = options.Issuer, Audience = options.Audience, IssuedAt = now, NotBefore = now,
            Expires = now.AddMinutes(options.AccessMinutes),
            Subject = new ClaimsIdentity([new("sub", user.Id.ToString()), new("tid", user.TenantId.ToString()), new("role", user.Role)]),
            SigningCredentials = new SigningCredentials(options.Key(), SecurityAlgorithms.HmacSha256),
        });
        return new Session(token, options.AccessMinutes * 60, user.DisplayName, user.Role);
    }

    private static (Guid Tenant, string Hash) Parse(string? cookie) =>
        cookie is not null && cookie.Split('.') is [var tenant, _] && Guid.TryParseExact(tenant, "N", out var id)
            ? (id, Hash(cookie))
            : throw new AppException(401, "bad_refresh", "انتهت الجلسة. سجّل الدخول من جديد.");

    private static string Hash(string token) => Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
}

public static class CallerExtensions
{
    public static Caller ToCaller(this ClaimsPrincipal user) =>
        Guid.TryParse(user.FindFirstValue("tid"), out var tenant) && Guid.TryParse(user.FindFirstValue("sub"), out var id) && user.FindFirstValue("role") is { } role
            ? new Caller(tenant, id, role)
            : throw new AppException(401, "bad_token", "سجّل الدخول من جديد.");
}
