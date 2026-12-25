using System.Text.Json;
using Microsoft.Extensions.AI;
using ShopCore.Domain;

namespace ShopCore.Application.Assistant;

public sealed record ToolOutcome(string Status, string Text);

/// <summary>
/// The only door between a model and the shop. A model can ask; this class decides.
/// Rules: only listed tools run, arguments are checked, the caller comes from the token, risky tools stop for a human.
/// </summary>
public sealed class ToolGateway(IOrders orders, IApprovals approvals, ISupport support, IKnowledge knowledge)
{
    private const int MaxResultLength = 4_000;

    public static IList<AITool> Declarations { get; } =
    [
        Declare("search_policies", "ابحث في سياسات المتجر عندما لا تكفي المصادر المعطاة.",
            """{"type":"object","properties":{"query":{"type":"string","maxLength":200}},"required":["query"],"additionalProperties":false}"""),
        Declare("get_order_status", "اقرأ حالة طلب للعميل الحالي برقم الطلب.",
            """{"type":"object","properties":{"order_number":{"type":"integer"}},"required":["order_number"],"additionalProperties":false}"""),
        Declare("create_support_ticket", "افتح تذكرة لموظف بشري.",
            """{"type":"object","properties":{"subject":{"type":"string","maxLength":120},"details":{"type":"string","maxLength":2000}},"required":["subject","details"],"additionalProperties":false}"""),
        Declare("request_refund", "اطلب استرداد طلب. لا ينفذ إلا بعد موافقة موظف.",
            """{"type":"object","properties":{"order_number":{"type":"integer"},"reason":{"type":"string","maxLength":500}},"required":["order_number","reason"],"additionalProperties":false}"""),
    ];

    public async Task<ToolOutcome> RunAsync(Caller caller, FunctionCallContent call, CancellationToken ct)
    {
        try
        {
            switch (call.Name)
            {
                case "search_policies":
                    var found = await knowledge.SearchAsync(caller, Text(call, "query", 200), 3, ct);
                    return Ok(string.Join("\n---\n", found.Select(p => $"{p.Title} / {p.Heading}: {p.Content}")));

                case "get_order_status":
                    var order = await orders.GetAsync(caller, Number(call, "order_number"), ct);
                    return Ok(JsonSerializer.Serialize(new { order.Number, order.Status, total = order.TotalCents / 100m, items = order.Lines.Select(l => l.Name) }, Readable));

                case "create_support_ticket":
                    var ticket = await support.OpenTicketAsync(caller, Text(call, "subject", 120), Text(call, "details", 2_000), ct);
                    return Ok($"تم فتح التذكرة {ticket}.");

                case "request_refund":
                    var approval = await approvals.RequestRefundAsync(caller, Number(call, "order_number"), Text(call, "reason", 500), ct);
                    return new ToolOutcome("needs_approval", $"أُرسل الطلب إلى موظف للموافقة. {approval.Summary}");

                default:
                    return new ToolOutcome("denied", "هذه الأداة غير مسموحة.");
            }
        }
        // Expected problems go back to the model as text, so it can explain them. Real bugs still fail loudly.
        catch (AppException e) { return new ToolOutcome("failed", e.Message); }
        catch (DomainException e) { return new ToolOutcome("failed", e.Message); }
    }

    private static readonly JsonSerializerOptions Readable = new(JsonSerializerDefaults.Web)
    {
        Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping,
    };

    private static ToolOutcome Ok(string text) =>
        new("ok", text.Length <= MaxResultLength ? text : text[..MaxResultLength]);

    private static AITool Declare(string name, string description, string schema) =>
        AIFunctionFactory.CreateDeclaration(name, description, JsonDocument.Parse(schema).RootElement.Clone());

    private static object? Raw(FunctionCallContent call, string name) =>
        call.Arguments is not null && call.Arguments.TryGetValue(name, out var value) ? value : null;

    private static string Text(FunctionCallContent call, string name, int max)
    {
        var value = Raw(call, name) switch
        {
            string s => s,
            JsonElement { ValueKind: JsonValueKind.String } e => e.GetString(),
            _ => null,
        };
        if (string.IsNullOrWhiteSpace(value) || value.Length > max)
            throw new AppException(400, "bad_tool_argument", $"القيمة {name} غير صالحة.");
        return value.Trim();
    }

    private static long Number(FunctionCallContent call, string name)
    {
        var raw = Raw(call, name);
        if (raw is JsonElement e && e.ValueKind == JsonValueKind.Number && e.TryGetInt64(out var n) && n > 0) return n;
        if (raw is long and > 0 or int and > 0) return Convert.ToInt64(raw);
        throw new AppException(400, "bad_tool_argument", $"القيمة {name} غير صالحة.");
    }
}
