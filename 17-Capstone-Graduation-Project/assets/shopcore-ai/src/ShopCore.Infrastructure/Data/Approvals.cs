using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ShopCore.Application;
using ShopCore.Domain;

namespace ShopCore.Infrastructure.Data;

public sealed class Approvals(TenantDb tenantDb, TimeProvider clock) : IApprovals
{
    private sealed record RefundArguments(long OrderNumber, string Reason);

    public Task<ApprovalView> RequestRefundAsync(Caller caller, long orderNumber, string reason, CancellationToken ct) =>
        tenantDb.RunAsync(caller.TenantId, async db =>
        {
            var order = await Orders.FindAsync(db, caller, orderNumber, ct);
            RefundPolicy.EnsureRefundable(order, clock.GetUtcNow());

            // One customer pressing twice should not create two requests for the same order.
            var open = await db.Approvals.AsNoTracking()
                .Where(a => a.Status == "pending" && a.Tool == "refund_order").ToListAsync(ct);
            var same = open.FirstOrDefault(a => Read(a).OrderNumber == orderNumber);
            if (same is not null) return ToView(same);

            var row = new ApprovalRow
            {
                Id = Guid.CreateVersion7(clock.GetUtcNow()), TenantId = caller.TenantId, Tool = "refund_order",
                Arguments = JsonSerializer.Serialize(new RefundArguments(orderNumber, reason), ShopDbExtensions.Json),
                Summary = $"استرداد {order.TotalCents / 100m:0.00} للطلب {orderNumber}", RequestedBy = caller.UserId, CreatedAt = clock.GetUtcNow(),
            };
            db.Approvals.Add(row);
            await db.SaveChangesAsync(ct);
            await db.AuditAsync(caller.TenantId, caller.UserId, "refund.requested", $"order:{orderNumber}", new { reason }, ct);
            await db.AddEventAsync(caller.TenantId, "approval.requested", new { id = row.Id, row.Summary }, ct);
            return ToView(row);
        }, ct);

    public Task<IReadOnlyList<ApprovalView>> PendingAsync(Caller caller, CancellationToken ct)
    {
        if (!caller.IsStaff) throw AppException.Forbidden();
        return tenantDb.RunAsync<IReadOnlyList<ApprovalView>>(caller.TenantId, async db =>
            [.. (await db.Approvals.AsNoTracking().Where(a => a.Status == "pending").OrderBy(a => a.CreatedAt).Take(100).ToListAsync(ct)).Select(ToView)], ct);
    }

    public Task<ApprovalView> DecideAsync(Caller caller, Guid id, bool approve, CancellationToken ct)
    {
        if (!caller.IsStaff) throw AppException.Forbidden();
        return tenantDb.RunAsync(caller.TenantId, async db =>
        {
            // Two agents may click at the same moment. The row lock makes the second one wait, then see "already decided".
            await db.Database.ExecuteSqlAsync($"SELECT 1 FROM approvals WHERE id = {id} FOR UPDATE", ct);
            var row = await db.Approvals.SingleOrDefaultAsync(a => a.Id == id, ct) ?? throw AppException.NotFound("الطلب");
            if (row.Status != "pending") throw new AppException(409, "already_decided", "تم اتخاذ القرار من قبل.");
            if (row.RequestedBy == caller.UserId) throw new AppException(403, "self_approval", "لا يمكنك الموافقة على طلبك.");

            var arguments = Read(row);
            row.DecidedBy = caller.UserId;
            row.DecidedAt = clock.GetUtcNow();
            row.Status = approve ? "approved" : "rejected";
            row.Result = approve ? await RefundAsync(db, caller, row, arguments, ct) : "رفض الموظف الطلب.";
            await db.SaveChangesAsync(ct);
            await db.AuditAsync(caller.TenantId, caller.UserId, $"refund.{row.Status}", $"order:{arguments.OrderNumber}", new { approval = id }, ct);
            return ToView(row);
        }, ct);
    }

    // The money moves in the same transaction as the decision: both happen, or neither does.
    private async Task<string> RefundAsync(ShopDb db, Caller caller, ApprovalRow approval, RefundArguments arguments, CancellationToken ct)
    {
        await db.Database.ExecuteSqlAsync($"SELECT 1 FROM orders WHERE number = {arguments.OrderNumber} FOR UPDATE", ct);
        var order = await Orders.FindAsync(db, caller, arguments.OrderNumber, ct);
        RefundPolicy.EnsureRefundable(order, approval.CreatedAt); // judged by the day the customer asked
        order.MoveTo(OrderStatus.Refunded, clock.GetUtcNow());
        await db.Database.ExecuteSqlAsync($"""
            INSERT INTO refunds (id, tenant_id, order_id, amount_cents, approval_id)
            VALUES ({Guid.CreateVersion7()}, {caller.TenantId}, {order.Id}, {order.TotalCents}, {approval.Id})
            """, ct);
        await db.AddEventAsync(caller.TenantId, "order.status_changed", new { order.Number, order.UserId, status = "refunded" }, ct);
        return $"تم استرداد {order.TotalCents / 100m:0.00}.";
    }

    private static RefundArguments Read(ApprovalRow row) => JsonSerializer.Deserialize<RefundArguments>(row.Arguments, ShopDbExtensions.Json)!;
    private static ApprovalView ToView(ApprovalRow a) => new(a.Id, a.Tool, a.Summary, a.Status, a.Result, a.CreatedAt);
}
