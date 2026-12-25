using System.Diagnostics;
using System.Diagnostics.Metrics;

namespace ShopCore.Application;

/// <summary>One place for the names we search for at three in the morning.</summary>
public static class Telemetry
{
    public const string Name = "ShopCore";
    public static readonly ActivitySource Source = new(Name);
    private static readonly Meter Meter = new(Name);

    public static readonly Counter<long> Answers = Meter.CreateCounter<long>("shopcore.ai.answers");
    public static readonly Counter<long> Tokens = Meter.CreateCounter<long>("shopcore.ai.tokens");
    public static readonly Counter<long> ToolCalls = Meter.CreateCounter<long>("shopcore.ai.tool_calls");
    public static readonly Histogram<double> FirstToken = Meter.CreateHistogram<double>("shopcore.ai.first_token", "ms");
    public static readonly Counter<long> OutboxEvents = Meter.CreateCounter<long>("shopcore.outbox.events");
}
