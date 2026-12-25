using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using ShopCore.Api.Auth;
using ShopCore.Application;

namespace ShopCore.Api.Endpoints;

public static class ShopEndpoints
{
    public sealed record PlaceOrderRequest(List<OrderItem> Items);
    public sealed record StatusRequest(string Status);
    public sealed record DocumentRequest(string Title, string Body);
    public sealed record DecisionRequest(bool Approve);

    public static void MapShop(this RouteGroupBuilder api)
    {
        api.MapGet("/products", (string? cursor, string? q, int? limit, ICatalog catalog, ClaimsPrincipal user, CancellationToken ct) =>
            catalog.ListAsync(user.ToCaller(), cursor, limit ?? 12, q, ct));
        api.MapPost("/products", async (NewProduct product, ICatalog catalog, ClaimsPrincipal user, CancellationToken ct) =>
            Results.Created((string?)null, await catalog.CreateAsync(user.ToCaller(), product, ct)));

        api.MapPost("/orders", async ([FromHeader(Name = "Idempotency-Key")] string? key, PlaceOrderRequest r, IOrders orders, ClaimsPrincipal user, CancellationToken ct) =>
        {
            var order = await orders.PlaceAsync(user.ToCaller(), r.Items ?? [], key ?? "", ct);
            return Results.Created($"/api/v1/orders/{order.Number}", order);
        });
        api.MapGet("/orders", (IOrders orders, ClaimsPrincipal user, CancellationToken ct) => orders.ListAsync(user.ToCaller(), ct));
        api.MapGet("/orders/{number:long}", (long number, IOrders orders, ClaimsPrincipal user, CancellationToken ct) => orders.GetAsync(user.ToCaller(), number, ct));
        // Demo payment: a real shop would wait for the payment provider's signed webhook here.
        api.MapPost("/orders/{number:long}/status", (long number, StatusRequest r, IOrders orders, ClaimsPrincipal user, CancellationToken ct) =>
            orders.MoveAsync(user.ToCaller(), number, r.Status, ct));

        api.MapGet("/documents", (IKnowledge knowledge, ClaimsPrincipal user, CancellationToken ct) => knowledge.ListAsync(user.ToCaller(), ct));
        api.MapPost("/documents", async (DocumentRequest r, IKnowledge knowledge, ClaimsPrincipal user, CancellationToken ct) =>
            Results.Accepted((string?)null, await knowledge.AddAsync(user.ToCaller(), r.Title, r.Body, ct)));
        api.MapDelete("/documents/{id:guid}", async (Guid id, IKnowledge knowledge, ClaimsPrincipal user, CancellationToken ct) =>
        {
            await knowledge.DeleteAsync(user.ToCaller(), id, ct);
            return Results.NoContent();
        });

        api.MapGet("/approvals", (IApprovals approvals, ClaimsPrincipal user, CancellationToken ct) => approvals.PendingAsync(user.ToCaller(), ct));
        api.MapPost("/approvals/{id:guid}/decision", (Guid id, DecisionRequest r, IApprovals approvals, ClaimsPrincipal user, CancellationToken ct) =>
            approvals.DecideAsync(user.ToCaller(), id, r.Approve, ct));
    }
}
