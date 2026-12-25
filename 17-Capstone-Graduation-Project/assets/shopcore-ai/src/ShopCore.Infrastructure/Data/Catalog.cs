using System.Buffers.Text;
using System.Text;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using ShopCore.Application;
using StackExchange.Redis;

namespace ShopCore.Infrastructure.Data;

/// <summary>
/// Pages of products in Redis for 30 seconds. Every key starts with the tenant, and a version number:
/// raising the version makes all old pages unreachable at once, so we never search for keys to delete.
/// </summary>
public sealed class CatalogCache(IConnectionMultiplexer redis, ILogger<CatalogCache> log)
{
    private static readonly TimeSpan Ttl = TimeSpan.FromSeconds(30);

    public async Task<T> GetOrLoadAsync<T>(Guid tenant, string name, Func<Task<T>> load)
    {
        string? key = null;
        try
        {
            var db = redis.GetDatabase();
            var version = (long?)await db.StringGetAsync(VersionKey(tenant)) ?? 0;
            key = $"t:{tenant}:products:v{version}:{name}";
            var hit = await db.StringGetAsync(key);
            if (hit.HasValue) return JsonSerializer.Deserialize<T>(hit.ToString())!;
        }
        catch (Exception e) when (e is RedisException or TimeoutException)
        {
            log.LogWarning(e, "Redis is not answering; reading from PostgreSQL");
            key = null;
        }

        var value = await load();
        if (key is not null)
        {
            try { await redis.GetDatabase().StringSetAsync(key, JsonSerializer.Serialize(value), Ttl); }
            catch (Exception e) when (e is RedisException or TimeoutException) { log.LogWarning(e, "Could not store the page"); }
        }
        return value;
    }

    public async Task InvalidateAsync(Guid tenant)
    {
        try { await redis.GetDatabase().StringIncrementAsync(VersionKey(tenant)); }
        catch (Exception e) when (e is RedisException or TimeoutException) { log.LogWarning(e, "Old pages may live up to {Ttl}", Ttl); }
    }

    private static string VersionKey(Guid tenant) => $"t:{tenant}:products:version";
}

public sealed class Catalog(TenantDb tenantDb, CatalogCache cache, TimeProvider clock) : ICatalog
{
    public Task<Page<ProductView>> ListAsync(Caller caller, string? cursor, int limit, string? search, CancellationToken ct)
    {
        limit = Math.Clamp(limit, 1, 50);
        search = string.IsNullOrWhiteSpace(search) ? null : search.Trim()[..Math.Min(search.Trim().Length, 60)];
        var after = Decode(cursor);
        var name = Convert.ToHexString(System.Security.Cryptography.SHA256.HashData(Encoding.UTF8.GetBytes($"{cursor}|{limit}|{search}")));
        return cache.GetOrLoadAsync(caller.TenantId, name, () => tenantDb.RunAsync(caller.TenantId, async db =>
        {
            var query = db.Products.AsNoTracking();
            if (search is not null)
            {
                var pattern = $"%{search.Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_")}%";
                query = query.Where(p => EF.Functions.ILike(p.Name, pattern) || EF.Functions.ILike(p.Description, pattern));
            }
            // Keyset paging: "continue after this row". Page 1000 costs the same as page 1.
            if (after is { } a)
                query = query.Where(p => EF.Functions.LessThan(ValueTuple.Create(p.CreatedAt, p.Id), ValueTuple.Create(a.At, a.Id)));
            var rows = await query.OrderByDescending(p => p.CreatedAt).ThenByDescending(p => p.Id).Take(limit + 1).ToListAsync(ct);
            var more = rows.Count > limit;
            var items = rows.Take(limit).ToList();
            return new Page<ProductView>([.. items.Select(ToView)], more ? Encode(items[^1].CreatedAt, items[^1].Id) : null);
        }, ct));
    }

    public async Task<ProductView> CreateAsync(Caller caller, NewProduct p, CancellationToken ct)
    {
        if (!caller.IsAdmin) throw AppException.Forbidden();
        if (string.IsNullOrWhiteSpace(p.Sku) || string.IsNullOrWhiteSpace(p.Name) || p.PriceCents <= 0 || p.Stock < 0)
            throw new AppException(400, "bad_product", "راجع الرمز والاسم والسعر والمخزون.");
        var now = clock.GetUtcNow();
        var row = new ProductRow
        {
            Id = Guid.CreateVersion7(now), TenantId = caller.TenantId, Sku = p.Sku.Trim().ToUpperInvariant(), Name = p.Name.Trim(),
            Description = p.Description?.Trim() ?? "", Category = p.Category?.Trim() ?? "عام", PriceCents = p.PriceCents, Stock = p.Stock, CreatedAt = now,
        };
        await tenantDb.RunAsync(caller.TenantId, async db =>
        {
            if (await db.Products.AnyAsync(x => x.Sku == row.Sku, ct)) throw new AppException(409, "sku_exists", "رمز المنتج مستعمل.");
            db.Products.Add(row);
            await db.SaveChangesAsync(ct);
        }, ct);
        await cache.InvalidateAsync(caller.TenantId);
        return ToView(row);
    }

    private static ProductView ToView(ProductRow p) => new(p.Id, p.Sku, p.Name, p.Description, p.Category, p.PriceCents, p.Stock);

    private static string Encode(DateTimeOffset at, Guid id) => Base64Url.EncodeToString(Encoding.UTF8.GetBytes($"{at.UtcTicks}|{id}"));

    private static (DateTimeOffset At, Guid Id)? Decode(string? cursor)
    {
        if (string.IsNullOrEmpty(cursor)) return null;
        try
        {
            var parts = Encoding.UTF8.GetString(Base64Url.DecodeFromChars(cursor)).Split('|');
            return (new DateTimeOffset(long.Parse(parts[0]), TimeSpan.Zero), Guid.Parse(parts[1]));
        }
        catch (Exception e) when (e is FormatException or IndexOutOfRangeException or ArgumentException or OverflowException)
        {
            throw new AppException(400, "bad_cursor", "رابط الصفحة غير صالح.");
        }
    }
}
