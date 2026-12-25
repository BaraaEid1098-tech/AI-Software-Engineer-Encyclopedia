namespace ShopCore.Domain;

public enum OrderStatus { Pending, Paid, Shipped, Delivered, Cancelled, Refunded }

public sealed class OrderLine
{
    public Guid TenantId { get; private set; }
    public Guid OrderId { get; private set; }
    public Guid ProductId { get; private set; }
    public string ProductName { get; private set; } = "";
    public int Quantity { get; private set; }
    public long UnitPriceCents { get; private set; }

    private OrderLine() { } // for EF Core

    internal OrderLine(Guid tenantId, Guid orderId, Guid productId, string name, int quantity, long unitPriceCents) =>
        (TenantId, OrderId, ProductId, ProductName, Quantity, UnitPriceCents) =
        (tenantId, orderId, productId, name, quantity, unitPriceCents);
}

/// <summary>An order knows its own rules: nobody outside can put it in an impossible state.</summary>
public sealed class Order
{
    public const int MaxQuantityPerLine = 20;

    // The only allowed moves. Everything that is not in this table is refused.
    private static readonly Dictionary<OrderStatus, OrderStatus[]> Moves = new()
    {
        [OrderStatus.Pending] = [OrderStatus.Paid, OrderStatus.Cancelled],
        [OrderStatus.Paid] = [OrderStatus.Shipped, OrderStatus.Refunded],
        [OrderStatus.Shipped] = [OrderStatus.Delivered, OrderStatus.Refunded],
        [OrderStatus.Delivered] = [OrderStatus.Refunded],
        [OrderStatus.Cancelled] = [],
        [OrderStatus.Refunded] = [],
    };

    private readonly List<OrderLine> _lines = [];

    public Guid Id { get; private set; }
    public Guid TenantId { get; private set; }
    public long Number { get; private set; }
    public Guid UserId { get; private set; }
    public OrderStatus Status { get; private set; }
    public long TotalCents { get; private set; }
    public DateTimeOffset CreatedAt { get; private set; }
    public DateTimeOffset UpdatedAt { get; private set; }
    public IReadOnlyList<OrderLine> Lines => _lines;

    private Order() { } // for EF Core

    public static Order Place(Guid tenantId, Guid userId, DateTimeOffset now)
    {
        return new Order
        {
            Id = Guid.CreateVersion7(now), TenantId = tenantId, UserId = userId,
            Status = OrderStatus.Pending, CreatedAt = now, UpdatedAt = now,
        };
    }

    public void AddLine(Guid productId, string name, int quantity, long unitPriceCents)
    {
        if (Status != OrderStatus.Pending) throw new DomainException("order_closed", "لا يمكن تعديل طلب مؤكد.");
        if (quantity is < 1 or > MaxQuantityPerLine)
            throw new DomainException("bad_quantity", $"الكمية يجب أن تكون بين 1 و{MaxQuantityPerLine}.");
        if (_lines.Any(l => l.ProductId == productId))
            throw new DomainException("duplicate_line", "المنتج مكرر في الطلب.");
        _lines.Add(new OrderLine(TenantId, Id, productId, name, quantity, unitPriceCents));
        TotalCents = checked(TotalCents + quantity * unitPriceCents);
    }

    public void MoveTo(OrderStatus next, DateTimeOffset now)
    {
        if (!Moves[Status].Contains(next))
            throw new DomainException("bad_transition", $"لا يمكن نقل الطلب من {Status} إلى {next}.");
        Status = next;
        UpdatedAt = now;
    }
}
