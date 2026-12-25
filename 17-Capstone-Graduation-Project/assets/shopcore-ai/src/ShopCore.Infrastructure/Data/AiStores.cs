using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShopCore.Application;

namespace ShopCore.Infrastructure.Data;

public sealed class AiBudget(TenantDb tenantDb, TimeProvider clock) : IAiBudget
{
    private sealed record TenantAi(bool AiEnabled, long MonthlyTokenLimit);

    public Task<Reservation> ReserveAsync(Caller caller, long tokens, CancellationToken ct)
    {
        var now = clock.GetUtcNow();
        var month = new DateOnly(now.Year, now.Month, 1);
        return tenantDb.RunAsync(caller.TenantId, async db =>
        {
            var tenant = await db.Database.SqlQuery<TenantAi>(
                $"SELECT ai_enabled, monthly_token_limit FROM tenants WHERE id = {caller.TenantId}").SingleAsync(ct);
            if (!tenant.AiEnabled) throw new AppException(503, "ai_disabled", "المساعد متوقف الآن. تواصل مع الدعم.");

            await db.Database.ExecuteSqlAsync(
                $"INSERT INTO ai_budget (tenant_id, month) VALUES ({caller.TenantId}, {month}) ON CONFLICT DO NOTHING", ct);
            // Check and reserve in one statement. "Read, compare, write" would let two requests pass together.
            var reserved = await db.Database.ExecuteSqlAsync($"""
                UPDATE ai_budget SET reserved = reserved + {tokens}
                WHERE tenant_id = {caller.TenantId} AND month = {month}
                  AND used + reserved + {tokens} <= {tenant.MonthlyTokenLimit}
                """, ct);
            if (reserved == 0) throw new AppException(429, "ai_quota_exceeded", "انتهى رصيد المساعد لهذا الشهر.");

            var id = Guid.CreateVersion7(now);
            await db.Database.ExecuteSqlAsync($"""
                INSERT INTO ai_calls (id, tenant_id, user_id, month, reserved_tokens)
                VALUES ({id}, {caller.TenantId}, {caller.UserId}, {month}, {tokens})
                """, ct);
            return new Reservation(id, caller, month, tokens);
        }, ct);
    }

    // No CancellationToken on purpose: the customer may leave, but the bill must still be written.
    public Task SettleAsync(Reservation r, CallResult result) =>
        tenantDb.RunAsync(r.Caller.TenantId, async db =>
        {
            var closed = await db.Database.ExecuteSqlAsync($"""
                UPDATE ai_calls SET outcome = {result.Outcome}, model = {result.Model}, input_tokens = {result.InputTokens},
                    output_tokens = {result.OutputTokens}, cost_usd = {result.CostUsd}, ttft_ms = {result.TtftMs},
                    total_ms = {result.TotalMs}, settled_at = now()
                WHERE id = {r.CallId} AND outcome = 'running'
                """);
            if (closed == 0) return; // the sweeper already returned these tokens
            long used = result.InputTokens + result.OutputTokens;
            await db.Database.ExecuteSqlAsync($"""
                UPDATE ai_budget SET reserved = reserved - {r.Tokens}, used = used + {used}
                WHERE tenant_id = {r.Caller.TenantId} AND month = {r.Month}
                """);
        }, CancellationToken.None);
}

public sealed class Conversations(TenantDb tenantDb) : IConversations
{
    public Task<Guid> OpenAsync(Caller caller, Guid? id, CancellationToken ct) => tenantDb.RunAsync(caller.TenantId, async db =>
    {
        if (id is { } existing)
        {
            var mine = await db.Database.SqlQuery<Guid>(
                $"SELECT id AS \"Value\" FROM conversations WHERE id = {existing} AND user_id = {caller.UserId}").AnyAsync(ct);
            return mine ? existing : throw AppException.NotFound("المحادثة");
        }
        var created = Guid.CreateVersion7();
        await db.Database.ExecuteSqlAsync($"INSERT INTO conversations (id, tenant_id, user_id) VALUES ({created}, {caller.TenantId}, {caller.UserId})", ct);
        return created;
    }, ct);

    public Task<IReadOnlyList<ChatTurn>> HistoryAsync(Caller caller, Guid conversationId, int last, CancellationToken ct) =>
        tenantDb.RunAsync<IReadOnlyList<ChatTurn>>(caller.TenantId, async db => await db.Database.SqlQuery<ChatTurn>($"""
            SELECT role, content FROM (
                SELECT id, role, content FROM messages WHERE conversation_id = {conversationId} ORDER BY id DESC LIMIT {last}
            ) recent ORDER BY id
            """).ToListAsync(ct), ct);

    public Task AppendAsync(Caller caller, Guid conversationId, ChatTurn turn, IReadOnlyList<Guid> citedChunks, CancellationToken ct)
    {
        var cited = JsonSerializer.Serialize(citedChunks);
        return tenantDb.RunAsync(caller.TenantId, db => db.Database.ExecuteSqlAsync($"""
            INSERT INTO messages (tenant_id, conversation_id, role, content, citations)
            VALUES ({caller.TenantId}, {conversationId}, {turn.Role}, {turn.Content}, {cited}::jsonb)
            """, ct), ct);
    }
}

public sealed class Support(TenantDb tenantDb) : ISupport
{
    public Task<string> OpenTicketAsync(Caller caller, string subject, string body, CancellationToken ct) =>
        tenantDb.RunAsync(caller.TenantId, async db =>
        {
            var id = Guid.CreateVersion7();
            await db.Database.ExecuteSqlAsync($"""
                INSERT INTO support_tickets (id, tenant_id, user_id, subject, body)
                VALUES ({id}, {caller.TenantId}, {caller.UserId}, {subject}, {body})
                """, ct);
            return id.ToString("N")[^8..].ToUpperInvariant();
        }, ct);
}
