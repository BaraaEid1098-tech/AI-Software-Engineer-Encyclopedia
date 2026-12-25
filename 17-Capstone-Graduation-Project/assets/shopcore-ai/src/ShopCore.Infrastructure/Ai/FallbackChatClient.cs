using System.Runtime.CompilerServices;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;

namespace ShopCore.Infrastructure.Ai;

/// <summary>
/// If the first provider fails before writing anything, ask the second one.
/// After the first word it is too late: the customer would see two half answers glued together.
/// </summary>
public sealed class FallbackChatClient(IChatClient primary, IChatClient backup, string backupModel, ILogger log) : DelegatingChatClient(primary)
{
    public override async IAsyncEnumerable<ChatResponseUpdate> GetStreamingResponseAsync(
        IEnumerable<ChatMessage> messages, ChatOptions? options = null, [EnumeratorCancellation] CancellationToken ct = default)
    {
        var list = messages as IList<ChatMessage> ?? [.. messages];
        var stream = base.GetStreamingResponseAsync(list, options, ct).GetAsyncEnumerator(ct);
        var failed = false;
        var started = false;
        try
        {
            while (true)
            {
                try
                {
                    if (!await stream.MoveNextAsync()) break;
                }
                catch (Exception e) when (!started && !ct.IsCancellationRequested)
                {
                    log.LogWarning(e, "Primary model failed before the first word; using the backup");
                    failed = true;
                    break;
                }
                started = true;
                yield return stream.Current;
            }
        }
        finally { await stream.DisposeAsync(); }

        if (!failed) yield break;
        var backupOptions = options?.Clone() ?? new ChatOptions();
        backupOptions.ModelId = backupModel;
        await foreach (var update in backup.GetStreamingResponseAsync(list, backupOptions, ct)) yield return update;
    }
}
