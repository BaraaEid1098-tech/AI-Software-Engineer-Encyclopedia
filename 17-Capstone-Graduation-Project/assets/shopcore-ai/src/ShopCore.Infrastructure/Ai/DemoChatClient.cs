using System.Runtime.CompilerServices;
using System.Text.Json;
using System.Text.RegularExpressions;
using Microsoft.Extensions.AI;

namespace ShopCore.Infrastructure.Ai;

/// <summary>
/// A tiny stand-in for a real model: no key, no internet, same answer every time.
/// It copies the best sentence from the sources and cites it, or asks for a tool. It does not "think".
/// It exists so the whole system can run, be tested and be measured for free.
/// </summary>
public sealed partial class DemoChatClient(TimeSpan delayPerWord) : IChatClient
{
    [GeneratedRegex("<source id=\"(\\d+)\" title=\"([^\"]*)\">\\n(.*?)\\n</source>", RegexOptions.Singleline)]
    private static partial Regex SourceTag();
    [GeneratedRegex("<question>(.*)</question>", RegexOptions.Singleline)]
    private static partial Regex QuestionTag();
    [GeneratedRegex(@"\d{4,}")]
    private static partial Regex OrderNumber();
    [GeneratedRegex("استرد|استرجاع (فلوس|المبلغ)|رجع.{0,6}(فلوس|المبلغ)|refund", RegexOptions.IgnoreCase)]
    private static partial Regex RefundWords();
    // Asking for a person, not only naming one: "من يوافق؟ موظف؟" is a question about the policy.
    [GeneratedRegex("(أريد|اريد|حول|كلم|افتح|سجل).{0,20}(موظف|بشري|إنسان|تذكرة|شكوى|الدعم)|عندي شكوى|(talk|speak).{0,12}(human|agent)", RegexOptions.IgnoreCase)]
    private static partial Regex HumanWords();

    public async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages, ChatOptions? options = null, [EnumeratorCancellation] CancellationToken ct = default)
    {
        var list = messages.ToList();
        var id = Guid.NewGuid().ToString("N");
        var (text, call) = Decide(list, toolsAllowed: options?.Tools?.Count > 0 && options.ToolMode is not NoneChatToolMode);
        var written = 0;

        if (call is not null)
        {
            written = 20;
            yield return new ChatResponseUpdate(ChatRole.Assistant, [call]) { MessageId = id, ModelId = options?.ModelId };
        }
        else
        {
            foreach (var word in text.Split(' '))
            {
                if (delayPerWord > TimeSpan.Zero) await Task.Delay(delayPerWord, ct);
                ct.ThrowIfCancellationRequested();
                written++;
                yield return new ChatResponseUpdate(ChatRole.Assistant, written == 1 ? word : " " + word) { MessageId = id, ModelId = options?.ModelId };
            }
        }

        var read = list.Sum(m => m.Text.Length) / 3; // about three characters per token
        yield return new ChatResponseUpdate(ChatRole.Assistant,
            [new UsageContent(new UsageDetails { InputTokenCount = read, OutputTokenCount = written * 2 })])
        {
            MessageId = id, ModelId = options?.ModelId,
            FinishReason = call is null ? ChatFinishReason.Stop : ChatFinishReason.ToolCalls,
        };
    }

    private static (string Text, FunctionCallContent? Call) Decide(List<ChatMessage> messages, bool toolsAllowed)
    {
        var result = messages[^1].Contents.OfType<FunctionResultContent>().LastOrDefault();
        if (result is not null) return (Explain(result.Result?.ToString() ?? ""), null);

        var prompt = messages.Last(m => m.Role == ChatRole.User).Text;
        var question = QuestionTag().Match(prompt).Groups[1].Value;
        var number = OrderNumber().Match(question);

        if (toolsAllowed && number.Success)
        {
            var order = long.Parse(number.Value);
            return RefundWords().IsMatch(question)
                ? ("", Call("request_refund", new() { ["order_number"] = order, ["reason"] = question }))
                : ("", Call("get_order_status", new() { ["order_number"] = order }));
        }
        if (toolsAllowed && HumanWords().IsMatch(question))
            return ("", Call("create_support_ticket", new() { ["subject"] = "طلب مساعدة من موظف", ["details"] = question }));

        var sources = SourceTag().Matches(prompt);
        if (sources.Count == 0) return ("أحتاج رقم الطلب حتى أستطيع المساعدة، أو أفتح لك تذكرة.", null);
        var best = sources[0]; // the reranker already put the best source first
        return ($"{System.Net.WebUtility.HtmlDecode(best.Groups[3].Value).Trim()} [{best.Groups[1].Value}]", null);
    }

    private static string Explain(string result)
    {
        if (!result.StartsWith('{')) return result;
        var order = JsonDocument.Parse(result).RootElement;
        var status = order.GetProperty("status").GetString() switch
        {
            "pending" => "بانتظار الدفع", "paid" => "مدفوع ويُجهز الآن", "shipped" => "في الطريق إليك",
            "delivered" => "تم توصيله", "cancelled" => "ملغى", "refunded" => "تم استرداد مبلغه", var other => other,
        };
        return $"طلبك رقم {order.GetProperty("number")} حالته الآن: {status}. المجموع {order.GetProperty("total")} ريال.";
    }

    private static FunctionCallContent Call(string name, Dictionary<string, object?> arguments) =>
        new($"demo-{Guid.NewGuid():N}", name, arguments);

    public async Task<ChatResponse> GetResponseAsync(IEnumerable<ChatMessage> messages, ChatOptions? options = null, CancellationToken cancellationToken = default) =>
        await GetStreamingResponseAsync(messages, options, cancellationToken).ToChatResponseAsync(cancellationToken);

    public object? GetService(Type serviceType, object? serviceKey = null) => serviceType.IsInstanceOfType(this) ? this : null;
    public void Dispose() { }
}
