namespace ShopCore.Application.Assistant;

public sealed class ModelPrice
{
    public decimal InputPerMillion { get; set; }
    public decimal OutputPerMillion { get; set; }
}

public sealed class AssistantOptions
{
    /// <summary>demo | openai | anthropic. "demo" needs no key and no internet.</summary>
    public string Provider { get; set; } = "demo";
    public string MainModel { get; set; } = "demo-main";
    public string FastModel { get; set; } = "demo-fast";
    public string? Endpoint { get; set; }
    public string? ApiKey { get; set; }

    public int MaxSteps { get; set; } = 5;
    public decimal MaxCostUsd { get; set; } = 0.10m;
    public int MaxOutputTokens { get; set; } = 800;
    public int TimeoutSeconds { get; set; } = 60;
    public long ReserveTokens { get; set; } = 8_000;
    public int Passages { get; set; } = 4;
    /// <summary>Below this rerank score we say "I do not know" instead of guessing.</summary>
    public double MinScore { get; set; } = 0.25;

    public Dictionary<string, ModelPrice> Prices { get; set; } = [];

    public decimal CostOf(string model, long input, long output) =>
        Prices.TryGetValue(model, out var p)
            ? (input * p.InputPerMillion + output * p.OutputPerMillion) / 1_000_000m
            : 0m;
}
