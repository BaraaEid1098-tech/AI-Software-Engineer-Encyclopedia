using System.Text.Json.Serialization;

namespace ShopCore.Application.Assistant;

public sealed record SourceView(int Index, Guid DocumentId, string Title, string Heading, string Excerpt, double Score);

/// <summary>Everything the browser can receive while an answer is being written.</summary>
[JsonDerivedType(typeof(Started))]
[JsonDerivedType(typeof(Sources))]
[JsonDerivedType(typeof(ToolStep))]
[JsonDerivedType(typeof(Token))]
[JsonDerivedType(typeof(Done))]
public abstract record AskEvent([property: JsonIgnore] string Name)
{
    public sealed record Started(Guid ConversationId, string Intent) : AskEvent("started");
    public sealed record Sources(IReadOnlyList<SourceView> Items) : AskEvent("sources");
    public sealed record ToolStep(string Tool, string Status, string Summary) : AskEvent("tool");
    public sealed record Token(string Text) : AskEvent("token");
    public sealed record Done(string Outcome, IReadOnlyList<int> Citations, bool Grounded, int InputTokens, int OutputTokens, decimal CostUsd) : AskEvent("done");
}
