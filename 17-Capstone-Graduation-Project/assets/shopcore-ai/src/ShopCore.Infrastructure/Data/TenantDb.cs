using System.Text.Json;
using Microsoft.EntityFrameworkCore;

namespace ShopCore.Infrastructure.Data;

/// <summary>
/// The single way to touch tenant data: open a transaction, tell PostgreSQL who the tenant is, run, commit.
/// The setting lives only inside the transaction, so a pooled connection never remembers the last tenant.
/// </summary>
public sealed class TenantDb(IDbContextFactory<ShopDb> factory)
{
    public async Task<T> RunAsync<T>(Guid tenantId, Func<ShopDb, Task<T>> work, CancellationToken ct)
    {
        await using var db = await factory.CreateDbContextAsync(ct);
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        await db.Database.ExecuteSqlAsync($"SELECT set_config('app.tenant_id', {tenantId.ToString()}, true)", ct);
        var result = await work(db);
        await tx.CommitAsync(ct);
        return result; // an exception skips the commit, and disposing the transaction rolls everything back
    }

    public Task RunAsync(Guid tenantId, Func<ShopDb, Task> work, CancellationToken ct) =>
        RunAsync(tenantId, async db => { await work(db); return true; }, ct);
}

public static class ShopDbExtensions
{
    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web);

    /// <summary>Must be called in the same transaction as the change the event describes.</summary>
    public static Task AddEventAsync(this ShopDb db, Guid tenantId, string type, object payload, CancellationToken ct)
    {
        var json = JsonSerializer.Serialize(payload, Json);
        var trace = System.Diagnostics.Activity.Current?.Id;
        return db.Database.ExecuteSqlAsync(
            $"INSERT INTO outbox (tenant_id, type, payload, traceparent) VALUES ({tenantId}, {type}, {json}::jsonb, {trace})", ct);
    }

    public static Task AuditAsync(this ShopDb db, Guid tenantId, Guid? actor, string action, string subject, object details, CancellationToken ct)
    {
        var json = JsonSerializer.Serialize(details, Json);
        return db.Database.ExecuteSqlAsync(
            $"INSERT INTO audit_log (tenant_id, actor_id, action, subject, details) VALUES ({tenantId}, {actor}, {action}, {subject}, {json}::jsonb)", ct);
    }
}
