using System.Security.Cryptography;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShopCore.Application;
using ShopCore.Domain;

namespace ShopCore.Infrastructure.Data;

public sealed class Orders(TenantDb tenantDb, CatalogCache cache, TimeProvider clock) : IOrders
{
    private sealed record Reserved(string Name, long PriceCents);
    private sealed record StoredResponse(string RequestHash, string? ResponseBody);

    public async Task<OrderView> PlaceAsync(Caller caller, IReadOnlyList<OrderItem> items, string key, CancellationToken ct)
    {
        if (key.Length is < 8 or > 100) throw new AppException(400, "bad_idempotency_key", "أرسل Idempotency-Key من 8 إلى 100 حرف.");
        if (items.Count is 0 or > 50) throw new AppException(400, "bad_items", "الطلب يحتاج منتجًا واحدًا على الأقل، و50 على الأكثر.");
        // Always lock products in the same order. Two carts with [A,B] and [B,A] would otherwise wait for each other forever.
        var sorted = items.OrderBy(i => i.ProductId).ToList();
        var hash = Convert.ToHexString(SHA256.HashData(JsonSerializer.SerializeToUtf8Bytes(sorted)));

        var view = await tenantDb.RunAsync(caller.TenantId, async db =>
        {
            // First request inserts the key. A second one with the same key waits here until the first commits.
            var isNew = await db.Database.ExecuteSqlAsync($"""
                INSERT INTO idempotency_keys (tenant_id, user_id, key, request_hash)
                VALUES ({caller.TenantId}, {caller.UserId}, {key}, {hash}) ON CONFLICT DO NOTHING
                """, ct) == 1;
            if (!isNew)
            {
                var stored = await db.Database.SqlQuery<StoredResponse>($"""
                    SELECT request_hash, response_body::text AS response_body FROM idempotency_keys
                    WHERE tenant_id = {caller.TenantId} AND user_id = {caller.UserId} AND key = {key}
                    """).SingleAsync(ct);
                if (stored.RequestHash != hash)
                    throw new AppException(422, "idempotency_key_reused", "المفتاح نفسه استُعمل مع طلب مختلف.");
                return JsonSerializer.Deserialize<OrderView>(stored.ResponseBody!, ShopDbExtensions.Json)!;
            }

            var order = Order.Place(caller.TenantId, caller.UserId, clock.GetUtcNow());
            foreach (var item in sorted)
            {
                // Check and subtract in one statement: PostgreSQL locks the row, so the last piece is sold once.
                var got = await db.Database.SqlQuery<Reserved>($"""
                    UPDATE products SET stock = stock - {item.Quantity}
                    WHERE id = {item.ProductId} AND stock >= {item.Quantity} AND {item.Quantity} > 0
                    RETURNING name, price_cents
                    """).ToListAsync(ct);
                if (got.Count == 0) throw new AppException(409, "out_of_stock", "الكمية المطلوبة غير متوفرة.");
                order.AddLine(item.ProductId, got[0].Name, item.Quantity, got[0].PriceCents);
            }

            db.Orders.Add(order);
            await db.SaveChangesAsync(ct);
            await db.AddEventAsync(caller.TenantId, "order.placed", new { order.Number, order.UserId, status = "pending" }, ct);

            var result = ToView(order);
            var body = JsonSerializer.Serialize(result, ShopDbExtensions.Json);
            await db.Database.ExecuteSqlAsync($"""
                UPDATE idempotency_keys SET response_body = {body}::jsonb
                WHERE tenant_id = {caller.TenantId} AND user_id = {caller.UserId} AND key = {key}
                """, ct);
            return result;
        }, ct);

        await cache.InvalidateAsync(caller.TenantId); // only after the commit
        return view;
    }

    public Task<IReadOnlyList<OrderView>> ListAsync(Caller caller, CancellationToken ct) =>
        tenantDb.RunAsync<IReadOnlyList<OrderView>>(caller.TenantId, async db =>
        {
            var query = db.Orders.AsNoTracking().Include(o => o.Lines).AsQueryable();
            if (!caller.IsStaff) query = query.Where(o => o.UserId == caller.UserId);
            var rows = await query.OrderByDescending(o => o.CreatedAt).Take(50).ToListAsync(ct);
            return [.. rows.Select(ToView)];
        }, ct);

    public Task<OrderView> GetAsync(Caller caller, long number, CancellationToken ct) =>
        tenantDb.RunAsync(caller.TenantId, async db => ToView(await FindAsync(db, caller, number, ct)), ct);

    public Task<OrderView> MoveAsync(Caller caller, long number, string status, CancellationToken ct)
    {
        if (!Enum.TryParse<OrderStatus>(status, ignoreCase: true, out var next) || next == OrderStatus.Refunded)
            throw new AppException(400, "bad_status", "حالة غير معروفة.");
        // A customer may pay or cancel. Shipping and delivery belong to the staff.
        if (!caller.IsStaff && next is not (OrderStatus.Paid or OrderStatus.Cancelled)) throw AppException.Forbidden();

        return tenantDb.RunAsync(caller.TenantId, async db =>
        {
            await db.Database.ExecuteSqlAsync($"SELECT 1 FROM orders WHERE number = {number} FOR UPDATE", ct);
            var order = await FindAsync(db, caller, number, ct);
            order.MoveTo(next, clock.GetUtcNow());
            await db.SaveChangesAsync(ct);
            if (next == OrderStatus.Cancelled)
                foreach (var line in order.Lines)
                    await db.Database.ExecuteSqlAsync($"UPDATE products SET stock = stock + {line.Quantity} WHERE id = {line.ProductId}", ct);
            await db.AddEventAsync(caller.TenantId, "order.status_changed",
                new { order.Number, order.UserId, status = next.ToString().ToLowerInvariant() }, ct);
            return ToView(order);
        }, ct);
    }

    internal static async Task<Order> FindAsync(ShopDb db, Caller caller, long number, CancellationToken ct)
    {
        var order = await db.Orders.Include(o => o.Lines).SingleOrDefaultAsync(o => o.Number == number, ct);
        // Somebody else's order looks exactly like a missing one, so the number leaks nothing.
        if (order is null || (!caller.IsStaff && order.UserId != caller.UserId)) throw AppException.NotFound("الطلب");
        return order;
    }

    internal static OrderView ToView(Order o) => new(o.Id, o.Number, o.Status.ToString().ToLowerInvariant(), o.TotalCents, o.CreatedAt,
        [.. o.Lines.Select(l => new OrderLineView(l.ProductId, l.ProductName, l.Quantity, l.UnitPriceCents))]);
}
