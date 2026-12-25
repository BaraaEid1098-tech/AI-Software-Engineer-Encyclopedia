namespace ShopCore.Application;

/// <summary>Who is asking. It always comes from the signed token, never from the request body or from a model.</summary>
public sealed record Caller(Guid TenantId, Guid UserId, string Role)
{
    public bool IsAdmin => Role == "admin";
    public bool IsStaff => Role is "agent" or "admin";
}

/// <summary>An expected failure with an HTTP status. Anything else is a bug and becomes a 500.</summary>
public sealed class AppException(int status, string code, string message) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;

    public static AppException NotFound(string what) => new(404, "not_found", $"{what} غير موجود.");
    public static AppException Forbidden() => new(403, "forbidden", "لا تملك صلاحية لهذا الإجراء.");
}

public sealed record Page<T>(IReadOnlyList<T> Items, string? NextCursor);

public sealed record ProductView(Guid Id, string Sku, string Name, string Description, string Category, long PriceCents, int Stock);
public sealed record NewProduct(string Sku, string Name, string Description, string Category, long PriceCents, int Stock);

public interface ICatalog
{
    Task<Page<ProductView>> ListAsync(Caller caller, string? cursor, int limit, string? search, CancellationToken ct);
    Task<ProductView> CreateAsync(Caller caller, NewProduct product, CancellationToken ct);
}

public sealed record OrderItem(Guid ProductId, int Quantity);
public sealed record OrderLineView(Guid ProductId, string Name, int Quantity, long UnitPriceCents);
public sealed record OrderView(Guid Id, long Number, string Status, long TotalCents, DateTimeOffset CreatedAt, IReadOnlyList<OrderLineView> Lines);

public interface IOrders
{
    Task<OrderView> PlaceAsync(Caller caller, IReadOnlyList<OrderItem> items, string idempotencyKey, CancellationToken ct);
    Task<IReadOnlyList<OrderView>> ListAsync(Caller caller, CancellationToken ct);
    Task<OrderView> GetAsync(Caller caller, long number, CancellationToken ct);
    Task<OrderView> MoveAsync(Caller caller, long number, string status, CancellationToken ct);
}

public sealed record ApprovalView(Guid Id, string Tool, string Summary, string Status, string? Result, DateTimeOffset CreatedAt);

public interface IApprovals
{
    Task<ApprovalView> RequestRefundAsync(Caller caller, long orderNumber, string reason, CancellationToken ct);
    Task<IReadOnlyList<ApprovalView>> PendingAsync(Caller caller, CancellationToken ct);
    Task<ApprovalView> DecideAsync(Caller caller, Guid id, bool approve, CancellationToken ct);
}

public interface ISupport
{
    Task<string> OpenTicketAsync(Caller caller, string subject, string body, CancellationToken ct);
}

public sealed record DocumentView(Guid Id, string Title, string Status, string? Error, int Chunks, DateTimeOffset CreatedAt);
public sealed record Passage(Guid ChunkId, Guid DocumentId, string Title, string Heading, string Content, double Score);

public interface IKnowledge
{
    Task<DocumentView> AddAsync(Caller caller, string title, string body, CancellationToken ct);
    Task<IReadOnlyList<DocumentView>> ListAsync(Caller caller, CancellationToken ct);
    Task DeleteAsync(Caller caller, Guid id, CancellationToken ct);
    /// <summary>Best passages first. Score is 0..1 and comes from the reranker.</summary>
    Task<IReadOnlyList<Passage>> SearchAsync(Caller caller, string query, int top, CancellationToken ct);
}

public interface IIntentClassifier
{
    Task<string> ClassifyAsync(string text, CancellationToken ct);
}

public sealed record Reservation(Guid CallId, Caller Caller, DateOnly Month, long Tokens);
public sealed record CallResult(string Outcome, string Model, int InputTokens, int OutputTokens, decimal CostUsd, int? TtftMs, int TotalMs);

/// <summary>Money first: tokens are reserved before the model runs, and settled after it stops for any reason.</summary>
public interface IAiBudget
{
    Task<Reservation> ReserveAsync(Caller caller, long tokens, CancellationToken ct);
    Task SettleAsync(Reservation reservation, CallResult result);
}

public sealed record ChatTurn(string Role, string Content);

public interface IConversations
{
    Task<Guid> OpenAsync(Caller caller, Guid? conversationId, CancellationToken ct);
    Task<IReadOnlyList<ChatTurn>> HistoryAsync(Caller caller, Guid conversationId, int last, CancellationToken ct);
    Task AppendAsync(Caller caller, Guid conversationId, ChatTurn turn, IReadOnlyList<Guid> citedChunks, CancellationToken ct);
}
