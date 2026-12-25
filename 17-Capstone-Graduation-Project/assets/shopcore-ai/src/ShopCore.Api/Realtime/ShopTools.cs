using System.ComponentModel;
using Microsoft.AspNetCore.Http;
using ModelContextProtocol.Server;
using ShopCore.Api.Auth;
using ShopCore.Application;

namespace ShopCore.Api.Realtime;

/// <summary>
/// The same shop, opened to other AI programs through the Model Context Protocol.
/// Only two reading tools are here. Anything that writes or refunds stays behind our own screen and our own approval.
/// </summary>
[McpServerToolType]
public sealed class ShopTools(IKnowledge knowledge, IOrders orders, IHttpContextAccessor http)
{
    private Caller Caller => http.HttpContext!.User.ToCaller();

    [McpServerTool(Name = "search_policies", ReadOnly = true), Description("Search the shop's policies. Returns the best passages with their titles.")]
    public async Task<IReadOnlyList<Passage>> SearchPoliciesAsync([Description("The question, in Arabic or English")] string query, CancellationToken ct) =>
        query is { Length: > 0 and <= 200 } ? await knowledge.SearchAsync(Caller, query, 3, ct) : [];

    [McpServerTool(Name = "get_order_status", ReadOnly = true), Description("Read one order of the signed-in customer.")]
    public Task<OrderView> GetOrderStatusAsync([Description("Order number, for example 1001")] long orderNumber, CancellationToken ct) =>
        orders.GetAsync(Caller, orderNumber, ct);
}
