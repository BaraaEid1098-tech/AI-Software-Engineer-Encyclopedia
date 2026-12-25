using System.Diagnostics;
using System.Text;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace ShopCore.Application.Assistant;

public sealed record AskCommand(string Question, Guid? ConversationId);

/// <summary>Answers one question: reserve budget, find sources, run the model with tools, check citations, settle.</summary>
public sealed class AskAssistant(
    IChatClient model, IKnowledge knowledge, IIntentClassifier classifier, IAiBudget budget,
    IConversations conversations, ToolGateway tools, IOptions<AssistantOptions> options, ILogger<AskAssistant> log)
{
    public const int MaxQuestionLength = 1_000;
    public const string AbstainText = "لم أجد جوابًا مؤكدًا في سياسات المتجر. هل تريد أن أفتح تذكرة ليرد عليك موظف؟";

    // These questions are answered by a tool, so weak search results do not mean "I do not know".
    private static readonly HashSet<string> ToolIntents = ["order_status", "refund_request", "human"];

    public async Task RunAsync(Caller caller, AskCommand command, Func<AskEvent, Task> emit, CancellationToken ct)
    {
        var question = command.Question?.Trim() ?? "";
        if (question.Length is 0 or > MaxQuestionLength)
            throw new AppException(400, "bad_question", $"اكتب سؤالًا من 1 إلى {MaxQuestionLength} حرف.");

        var o = options.Value;
        using var span = Telemetry.Source.StartActivity("assistant.ask");
        var clock = Stopwatch.StartNew();
        var reservation = await budget.ReserveAsync(caller, o.ReserveTokens, ct);
        var run = new Run(o.MainModel);

        // Two ways to stop: the browser went away (ct), or we ran out of time.
        using var limited = CancellationTokenSource.CreateLinkedTokenSource(ct);
        limited.CancelAfter(TimeSpan.FromSeconds(o.TimeoutSeconds));
        try
        {
            await AnswerAsync(caller, question, command.ConversationId, run, clock, emit, limited.Token);
        }
        catch (OperationCanceledException)
        {
            run.Outcome = ct.IsCancellationRequested ? "cancelled" : "failed";
            throw;
        }
        catch
        {
            run.Outcome = "failed";
            throw;
        }
        finally
        {
            var cost = o.CostOf(run.Model, run.InputTokens, run.OutputTokens);
            await budget.SettleAsync(reservation, new CallResult(run.Outcome, run.Model, run.InputTokens, run.OutputTokens,
                cost, run.TtftMs, (int)clock.ElapsedMilliseconds));
            span?.SetTag("ai.outcome", run.Outcome);
            Telemetry.Answers.Add(1, new("outcome", run.Outcome), new("model", run.Model));
            Telemetry.Tokens.Add(run.InputTokens + run.OutputTokens, new KeyValuePair<string, object?>("model", run.Model));
            log.LogInformation("Answer {Outcome} by {Model}: {Input}+{Output} tokens, {Ms} ms",
                run.Outcome, run.Model, run.InputTokens, run.OutputTokens, clock.ElapsedMilliseconds);
        }
    }

    private async Task AnswerAsync(Caller caller, string question, Guid? conversationId, Run run, Stopwatch clock,
        Func<AskEvent, Task> emit, CancellationToken ct)
    {
        var o = options.Value;

        // Neither needs the other, so they run at the same time.
        var intentTask = classifier.ClassifyAsync(question, ct);
        var searchTask = knowledge.SearchAsync(caller, question, o.Passages, ct);
        await Task.WhenAll(intentTask, searchTask);
        var intent = await intentTask;
        var passages = (await searchTask).Where(p => p.Score >= o.MinScore).ToList();

        var conversation = await conversations.OpenAsync(caller, conversationId, ct);
        var history = await conversations.HistoryAsync(caller, conversation, last: 6, ct);
        await conversations.AppendAsync(caller, conversation, new ChatTurn("user", question), [], ct);
        await emit(new AskEvent.Started(conversation, intent));
        await emit(new AskEvent.Sources([.. passages.Select((p, i) =>
            new SourceView(i + 1, p.DocumentId, p.Title, p.Heading, p.Content, Math.Round(p.Score, 3)))]));

        if (passages.Count == 0 && !ToolIntents.Contains(intent))
        {
            run.Outcome = "abstained"; // No evidence: do not even call the model.
            await emit(new AskEvent.Token(AbstainText));
            await FinishAsync(caller, conversation, AbstainText, passages, run, emit);
            return;
        }

        run.Model = intent is "order_status" or "human" ? o.FastModel : o.MainModel;
        var messages = PromptBuilder.Build(history, passages, question);
        var answer = new StringBuilder();
        run.Outcome = "answered";

        for (var step = 1; step <= o.MaxSteps; step++)
        {
            var lastStep = step == o.MaxSteps || o.CostOf(run.Model, run.InputTokens, run.OutputTokens) >= o.MaxCostUsd;
            var chat = new ChatOptions
            {
                ModelId = run.Model, MaxOutputTokens = o.MaxOutputTokens, Tools = ToolGateway.Declarations,
                ToolMode = lastStep ? ChatToolMode.None : ChatToolMode.Auto, // out of budget: answer with what you have
            };

            var updates = new List<ChatResponseUpdate>();
            await foreach (var update in model.GetStreamingResponseAsync(messages, chat, ct))
            {
                updates.Add(update);
                if (update.Text.Length == 0) continue;
                if (run.TtftMs is null)
                {
                    run.TtftMs = (int)clock.ElapsedMilliseconds;
                    Telemetry.FirstToken.Record(run.TtftMs.Value, new KeyValuePair<string, object?>("model", run.Model));
                }
                answer.Append(update.Text);
                await emit(new AskEvent.Token(update.Text));
            }

            var response = updates.ToChatResponse();
            run.InputTokens += (int)(response.Usage?.InputTokenCount ?? 0);
            run.OutputTokens += (int)(response.Usage?.OutputTokenCount ?? 0);
            messages.AddRange(response.Messages);

            // A cut-off or refused reply may hold half a tool call: never run it.
            var calls = response.FinishReason == ChatFinishReason.Length || response.FinishReason == ChatFinishReason.ContentFilter
                ? [] : response.Messages.SelectMany(m => m.Contents).OfType<FunctionCallContent>().ToList();
            if (calls.Count == 0 || lastStep) break;

            var results = new List<AIContent>();
            foreach (var call in calls)
            {
                await emit(new AskEvent.ToolStep(call.Name, "running", ""));
                var outcome = await tools.RunAsync(caller, call, ct);
                if (outcome.Status == "needs_approval") run.Outcome = "needs_approval";
                run.UsedTool |= outcome.Status is "ok" or "needs_approval";
                Telemetry.ToolCalls.Add(1, new("tool", call.Name), new("status", outcome.Status));
                await emit(new AskEvent.ToolStep(call.Name, outcome.Status, outcome.Text));
                results.Add(new FunctionResultContent(call.CallId, outcome.Text));
            }
            messages.Add(new ChatMessage(ChatRole.Tool, results));
        }

        if (answer.Length == 0)
        {
            run.Outcome = "abstained";
            answer.Append(AbstainText);
            await emit(new AskEvent.Token(AbstainText));
        }
        await FinishAsync(caller, conversation, answer.ToString(), passages, run, emit);
    }

    private async Task FinishAsync(Caller caller, Guid conversation, string answer, List<Passage> passages, Run run, Func<AskEvent, Task> emit)
    {
        var (cited, grounded) = Citations.Check(answer, passages.Count);
        await conversations.AppendAsync(caller, conversation, new ChatTurn("assistant", answer),
            [.. cited.Select(n => passages[n - 1].ChunkId)], CancellationToken.None);
        var cost = options.Value.CostOf(run.Model, run.InputTokens, run.OutputTokens);
        await emit(new AskEvent.Done(run.Outcome, cited, grounded || run.UsedTool || run.Outcome == "abstained",
            run.InputTokens, run.OutputTokens, cost));
    }

    private sealed class Run(string model)
    {
        public string Outcome = "failed";
        public string Model = model;
        public int InputTokens, OutputTokens;
        public int? TtftMs;
        public bool UsedTool;
    }
}
