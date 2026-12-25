namespace ShopCore.Domain;

/// <summary>Is this order allowed to be refunded? The answer is code, never a model's opinion.</summary>
public static class RefundPolicy
{
    public static readonly TimeSpan Window = TimeSpan.FromDays(30);

    public static void EnsureRefundable(Order order, DateTimeOffset now)
    {
        if (order.Status is not (OrderStatus.Paid or OrderStatus.Shipped or OrderStatus.Delivered))
            throw new DomainException("not_refundable", "حالة الطلب لا تسمح بالاسترداد.");
        if (now - order.CreatedAt > Window)
            throw new DomainException("refund_window_closed", "انتهت مدة الاسترداد، وهي 30 يومًا.");
    }
}
