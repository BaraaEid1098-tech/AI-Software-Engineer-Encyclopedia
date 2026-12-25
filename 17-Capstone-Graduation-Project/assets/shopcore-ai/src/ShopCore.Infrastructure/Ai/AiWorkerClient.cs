using System.Globalization;
using System.Net.Http.Json;
using ShopCore.Application;

namespace ShopCore.Infrastructure.Ai;

/// <summary>Calls the Python service. Timeouts and retries are added once, in ServiceRegistration.</summary>
public sealed class AiWorkerClient(HttpClient http) : IIntentClassifier
{
    private sealed record EmbedReply(float[][] Vectors);
    private sealed record RerankReply(double[] Scores);
    private sealed record ClassifyReply(string Intent, double Confidence);

    /// <summary>Returns the vector in pgvector's text form: [0.1,0.2,...].</summary>
    public async Task<string> EmbedAsync(string text, CancellationToken ct)
    {
        var reply = await PostAsync<EmbedReply>("/embed", new { texts = new[] { text } }, ct);
        return "[" + string.Join(',', reply.Vectors[0].Select(v => v.ToString("G9", CultureInfo.InvariantCulture))) + "]";
    }

    public async Task<double[]> RerankAsync(string query, string[] passages, CancellationToken ct) =>
        (await PostAsync<RerankReply>("/rerank", new { query, passages }, ct)).Scores;

    public async Task<string> ClassifyAsync(string text, CancellationToken ct)
    {
        var reply = await PostAsync<ClassifyReply>("/classify", new { text }, ct);
        return reply.Confidence >= 0.45 ? reply.Intent : "other";
    }

    private async Task<T> PostAsync<T>(string path, object body, CancellationToken ct)
    {
        using var response = await http.PostAsJsonAsync(path, body, ct);
        response.EnsureSuccessStatusCode();
        return (await response.Content.ReadFromJsonAsync<T>(ct))!;
    }
}
