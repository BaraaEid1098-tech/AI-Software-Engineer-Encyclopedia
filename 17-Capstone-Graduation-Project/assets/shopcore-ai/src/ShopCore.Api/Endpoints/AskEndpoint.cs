using System.Security.Claims;
using System.Text.Encodings.Web;
using System.Text.Json;
using ShopCore.Api.Auth;
using ShopCore.Application;
using ShopCore.Application.Assistant;

namespace ShopCore.Api.Endpoints;

/// <summary>Server-Sent Events: one long HTTP response, made of small text blocks "event: … data: …".</summary>
public static class AskEndpoint
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping, // Arabic stays Arabic: "\u0645" is three times bigger than "م"
    };

    public static void MapAsk(this RouteGroupBuilder api) =>
        api.MapPost("/ai/ask", async (AskCommand command, AskAssistant assistant, HttpContext http, ILogger<AskAssistant> log) =>
        {
            var caller = http.User.ToCaller();
            var ct = http.RequestAborted; // fires when the browser closes the tab or presses stop
            var response = http.Response;

            async Task Send(string name, object data)
            {
                if (!response.HasStarted)
                {
                    response.ContentType = "text/event-stream";
                    response.Headers.CacheControl = "no-cache";
                    response.Headers["X-Accel-Buffering"] = "no"; // tell nginx not to collect the words
                }
                await response.WriteAsync($"event: {name}\ndata: {JsonSerializer.Serialize(data, data.GetType(), Json)}\n\n", ct);
                await response.Body.FlushAsync(ct);
            }

            try
            {
                await assistant.RunAsync(caller, command, e => Send(e.Name, e), ct);
            }
            catch (OperationCanceledException) when (ct.IsCancellationRequested)
            {
                // The customer left. The budget is already settled; there is nobody to answer.
            }
            catch (Exception e) when (response.HasStarted)
            {
                // Too late for an HTTP status, so the error travels as an event.
                log.LogError(e, "The answer stopped in the middle");
                await Send("error", new { code = (e as AppException)?.Code ?? "assistant_failed", message = "تعذر إكمال الرد. حاول مرة أخرى." });
            }
        }).RequireRateLimiting("ai");
}
