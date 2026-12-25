using ShopCore.Domain;

namespace ShopCore.UnitTests;

public sealed class OrderTests
{
    private static readonly DateTimeOffset Now = new(2026, 12, 1, 9, 0, 0, TimeSpan.Zero);
    private static Order NewOrder() => Order.Place(Guid.NewGuid(), Guid.NewGuid(), Now);

    [Fact]
    public void Total_is_the_sum_of_all_lines()
    {
        var order = NewOrder();
        order.AddLine(Guid.NewGuid(), "حذاء", 2, 24_900);
        order.AddLine(Guid.NewGuid(), "زجاجة", 1, 8_900);
        Assert.Equal(58_700, order.TotalCents);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(21)]
    public void Strange_quantities_are_refused(int quantity)
    {
        var error = Assert.Throws<DomainException>(() => NewOrder().AddLine(Guid.NewGuid(), "حذاء", quantity, 100));
        Assert.Equal("bad_quantity", error.Code);
    }

    [Theory]
    [InlineData(OrderStatus.Shipped)]   // not paid yet
    [InlineData(OrderStatus.Delivered)]
    [InlineData(OrderStatus.Refunded)]
    public void A_pending_order_cannot_jump_ahead(OrderStatus next) =>
        Assert.Equal("bad_transition", Assert.Throws<DomainException>(() => NewOrder().MoveTo(next, Now)).Code);

    [Fact]
    public void The_normal_road_works_and_a_refund_happens_once()
    {
        var order = NewOrder();
        foreach (var next in new[] { OrderStatus.Paid, OrderStatus.Shipped, OrderStatus.Delivered, OrderStatus.Refunded })
            order.MoveTo(next, Now);
        Assert.Throws<DomainException>(() => order.MoveTo(OrderStatus.Refunded, Now));
    }

    [Theory]
    [InlineData(30, true)]
    [InlineData(31, false)]
    public void Refund_window_ends_after_thirty_days(int days, bool allowed)
    {
        var order = NewOrder();
        order.MoveTo(OrderStatus.Paid, Now);
        var error = Record.Exception(() => RefundPolicy.EnsureRefundable(order, Now.AddDays(days)));
        Assert.Equal(allowed, error is null);
    }
}
