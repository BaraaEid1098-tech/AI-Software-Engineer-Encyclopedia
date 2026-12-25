using Microsoft.EntityFrameworkCore;
using ShopCore.Domain;

namespace ShopCore.Infrastructure.Data;

public sealed class UserRow
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string Email { get; set; } = "";
    public string DisplayName { get; set; } = "";
    public string PasswordHash { get; set; } = "";
    public string Role { get; set; } = "";
    public DateTimeOffset? ErasedAt { get; set; }
}

public sealed class RefreshTokenRow
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public Guid UserId { get; set; }
    public Guid FamilyId { get; set; }
    public string TokenHash { get; set; } = "";
    public DateTimeOffset ExpiresAt { get; set; }
    public DateTimeOffset? UsedAt { get; set; }
    public DateTimeOffset? RevokedAt { get; set; }
}

public sealed class ProductRow
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string Sku { get; set; } = "";
    public string Name { get; set; } = "";
    public string Description { get; set; } = "";
    public string Category { get; set; } = "";
    public long PriceCents { get; set; }
    public int Stock { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class DocumentRow
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string Title { get; set; } = "";
    public string Body { get; set; } = "";
    public string Status { get; set; } = "queued";
    public string? Error { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ApprovalRow
{
    public Guid Id { get; set; }
    public Guid TenantId { get; set; }
    public string Tool { get; set; } = "";
    public string Arguments { get; set; } = "{}";
    public string Summary { get; set; } = "";
    public Guid RequestedBy { get; set; }
    public string Status { get; set; } = "pending";
    public Guid? DecidedBy { get; set; }
    public DateTimeOffset? DecidedAt { get; set; }
    public string? Result { get; set; }
    public DateTimeOffset CreatedAt { get; set; }
}

public sealed class ShopDb(DbContextOptions<ShopDb> options) : DbContext(options)
{
    public DbSet<UserRow> Users => Set<UserRow>();
    public DbSet<RefreshTokenRow> RefreshTokens => Set<RefreshTokenRow>();
    public DbSet<ProductRow> Products => Set<ProductRow>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<DocumentRow> Documents => Set<DocumentRow>();
    public DbSet<ApprovalRow> Approvals => Set<ApprovalRow>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        // The SQL migrations are the source of truth. This only tells EF how to read them.
        model.Entity<UserRow>().ToTable("users");
        model.Entity<RefreshTokenRow>().ToTable("refresh_tokens");
        model.Entity<ProductRow>().ToTable("products");
        model.Entity<DocumentRow>().ToTable("documents");
        model.Entity<ApprovalRow>(e =>
        {
            e.ToTable("approvals");
            e.Property(a => a.Arguments).HasColumnType("jsonb");
        });
        model.Entity<Order>(e =>
        {
            e.ToTable("orders");
            e.Property(o => o.Number).ValueGeneratedOnAdd();
            e.Property(o => o.Status).HasConversion(s => s.ToString().ToLowerInvariant(), s => Enum.Parse<OrderStatus>(s, true));
            e.HasMany(o => o.Lines).WithOne().HasForeignKey(l => l.OrderId);
            e.Navigation(o => o.Lines).HasField("_lines").UsePropertyAccessMode(PropertyAccessMode.Field);
        });
        model.Entity<OrderLine>(e =>
        {
            e.ToTable("order_lines");
            e.HasKey(l => new { l.TenantId, l.OrderId, l.ProductId });
        });
    }
}
