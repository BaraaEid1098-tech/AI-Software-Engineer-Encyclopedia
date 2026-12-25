using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using ShopCore.Api.Auth;
using ShopCore.Application;
using ShopCore.Infrastructure.Data;

namespace ShopCore.Api.Endpoints;

public static class AdminEndpoints
{
    public sealed record AiSwitch(bool Enabled);
    public sealed record UsageView(bool AiEnabled, long TokenLimit, long Used, long Reserved, long Questions, long Abstained,
        long Failed, decimal CostUsd, double? P95FirstTokenMs);

    public static void MapAdmin(this RouteGroupBuilder api)
    {
        api.MapGet("/admin/usage", (TenantDb tenantDb, ClaimsPrincipal user, TimeProvider clock, CancellationToken ct) =>
        {
            var caller = Admin(user);
            var month = new DateOnly(clock.GetUtcNow().Year, clock.GetUtcNow().Month, 1);
            return tenantDb.RunAsync(caller.TenantId, db => db.Database.SqlQuery<UsageView>($"""
                SELECT t.ai_enabled, t.monthly_token_limit AS token_limit, coalesce(b.used, 0) AS used, coalesce(b.reserved, 0) AS reserved,
                       count(c.id) AS questions,
                       count(c.id) FILTER (WHERE c.outcome = 'abstained') AS abstained,
                       count(c.id) FILTER (WHERE c.outcome IN ('failed', 'expired')) AS failed,
                       coalesce(sum(c.cost_usd), 0) AS cost_usd,
                       percentile_cont(0.95) WITHIN GROUP (ORDER BY c.ttft_ms) AS p95first_token_ms
                FROM tenants t
                LEFT JOIN ai_budget b ON b.tenant_id = t.id AND b.month = {month}
                LEFT JOIN ai_calls c ON c.tenant_id = t.id AND c.month = {month}
                GROUP BY t.ai_enabled, t.monthly_token_limit, b.used, b.reserved
                """).SingleAsync(ct), ct);
        });

        // The big red button: one shop can stop its assistant without a deployment.
        api.MapPut("/admin/ai", async (AiSwitch r, TenantDb tenantDb, ClaimsPrincipal user, CancellationToken ct) =>
        {
            var caller = Admin(user);
            await tenantDb.RunAsync(caller.TenantId, async db =>
            {
                await db.Database.ExecuteSqlAsync($"UPDATE tenants SET ai_enabled = {r.Enabled} WHERE id = {caller.TenantId}", ct);
                await db.AuditAsync(caller.TenantId, caller.UserId, r.Enabled ? "ai.enabled" : "ai.disabled", $"tenant:{caller.TenantId}", new { }, ct);
            }, ct);
            return Results.NoContent();
        });

        // The right to be forgotten. Orders stay for accounting, but nothing in them says who the person was.
        api.MapDelete("/users/{id:guid}/personal-data", async (Guid id, TenantDb tenantDb, ClaimsPrincipal user, CancellationToken ct) =>
        {
            var caller = user.ToCaller();
            if (!caller.IsAdmin && caller.UserId != id) throw AppException.Forbidden();
            await tenantDb.RunAsync(caller.TenantId, async db =>
            {
                var changed = await db.Database.ExecuteSqlAsync($"""
                    UPDATE users SET email = {"erased-" + id.ToString("N")}, display_name = 'محذوف', password_hash = '!', erased_at = now()
                    WHERE id = {id} AND erased_at IS NULL
                    """, ct);
                if (changed == 0) throw AppException.NotFound("المستخدم");
                await db.Database.ExecuteSqlAsync($"UPDATE refresh_tokens SET revoked_at = now() WHERE user_id = {id} AND revoked_at IS NULL", ct);
                await db.Database.ExecuteSqlAsync($"UPDATE support_tickets SET subject = '[erased]', body = '[erased]' WHERE user_id = {id}", ct);
                await db.Database.ExecuteSqlAsync($"""
                    UPDATE messages SET content = '[erased]'
                    WHERE conversation_id IN (SELECT id FROM conversations WHERE user_id = {id})
                    """, ct);
                await db.AuditAsync(caller.TenantId, caller.UserId, "user.erased", $"user:{id}", new { }, ct);
            }, ct);
            return Results.NoContent();
        });
    }

    private static Caller Admin(ClaimsPrincipal user) => user.ToCaller() is { IsAdmin: true } caller ? caller : throw AppException.Forbidden();
}
