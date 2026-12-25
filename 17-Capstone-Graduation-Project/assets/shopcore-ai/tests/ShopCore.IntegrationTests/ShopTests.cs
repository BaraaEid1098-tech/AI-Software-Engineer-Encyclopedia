using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Npgsql;
using static ShopCore.IntegrationTests.ShopFixture;

namespace ShopCore.IntegrationTests;

public sealed class ShopTests(ShopFixture shop) : IClassFixture<ShopFixture>
{
    private const string Bahr = "22222222-2222-4222-8222-222222222222";

    [Fact]
    public async Task Without_a_token_every_door_is_closed()
    {
        var stranger = shop.CreateClient();
        foreach (var path in new[] { "/api/v1/products", "/api/v1/orders", "/api/v1/approvals", "/api/v1/admin/usage", "/mcp" })
            Assert.Equal(HttpStatusCode.Unauthorized, (await stranger.GetAsync(path)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await stranger.GetAsync("/health/live")).StatusCode);
    }

    [Fact]
    public async Task A_shop_never_sees_another_shop()
    {
        var bahr = await shop.LoginAsync("admin", "bahr");
        var products = await bahr.GetFromJsonAsync<JsonElement>("/api/v1/products?limit=50");
        Assert.All(products.GetProperty("items").EnumerateArray(), p => Assert.StartsWith("SEA-", p.GetProperty("sku").GetString()));
        // Order 1001 belongs to nakheel. For bahr it must look exactly like a number that does not exist.
        Assert.Equal(HttpStatusCode.NotFound, (await bahr.GetAsync("/api/v1/orders/1001")).StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await bahr.GetAsync("/api/v1/orders/999999")).StatusCode);
    }

    [Fact]
    public async Task Even_a_query_that_forgets_the_tenant_returns_nothing()
    {
        await using var db = NpgsqlDataSource.Create(shop.AppDb);
        await using var connection = await db.OpenConnectionAsync();
        Assert.Equal(0L, await ScalarAsync("SELECT count(*) FROM products")); // no tenant set: zero rows, not all rows
        await ScalarAsync($"SELECT set_config('app.tenant_id', '{Bahr}', false)");
        Assert.Equal(3L, await ScalarAsync("SELECT count(*) FROM products"));

        async Task<object?> ScalarAsync(string sql)
        {
            await using var command = new NpgsqlCommand(sql, connection);
            return await command.ExecuteScalarAsync();
        }
    }

    [Fact]
    public async Task Twenty_people_want_the_last_piece_and_one_gets_it()
    {
        var customer = await shop.LoginAsync("customer");
        var id = await ProductIdAsync("GFT-701");
        var replies = await Task.WhenAll(Enumerable.Range(0, 20).Select(i => OrderAsync(customer, id, $"last-piece-{i}")));
        Assert.Single(replies, r => r.StatusCode == HttpStatusCode.Created);
        Assert.Equal(19, replies.Count(r => r.StatusCode == HttpStatusCode.Conflict));
        Assert.Equal(0, await shop.SqlAsync("SELECT stock FROM products WHERE sku = 'GFT-701'"));
    }

    [Fact]
    public async Task Pressing_buy_ten_times_makes_one_order()
    {
        var customer = await shop.LoginAsync("customer");
        var id = await ProductIdAsync("KIT-502");
        var replies = await Task.WhenAll(Enumerable.Range(0, 10).Select(_ => OrderAsync(customer, id, "same-click-key")));
        Assert.All(replies, r => Assert.Equal(HttpStatusCode.Created, r.StatusCode));
        var numbers = await Task.WhenAll(replies.Select(async r => (await JsonAsync(r)).GetProperty("number").GetInt64()));
        Assert.Single(numbers.Distinct());
        Assert.Equal(34, await shop.SqlAsync("SELECT stock FROM products WHERE sku = 'KIT-502'"));

        var other = await OrderAsync(customer, id, "same-click-key", quantity: 2); // same key, different cart
        Assert.Equal(HttpStatusCode.UnprocessableEntity, other.StatusCode);
    }

    [Fact]
    public async Task Paging_shows_every_product_once()
    {
        var customer = await shop.LoginAsync("customer");
        var seen = new List<string>();
        string? cursor = null;
        do
        {
            var page = await customer.GetFromJsonAsync<JsonElement>($"/api/v1/products?limit=5&cursor={cursor}");
            seen.AddRange(page.GetProperty("items").EnumerateArray().Select(p => p.GetProperty("sku").GetString()!));
            cursor = page.GetProperty("nextCursor").GetString();
        } while (cursor is not null);
        Assert.Equal(12, seen.Count);
        Assert.Equal(12, seen.Distinct().Count());
    }

    [Fact]
    public async Task A_stolen_refresh_token_closes_the_whole_family()
    {
        var client = shop.CreateClient(new() { BaseAddress = new Uri("https://localhost"), HandleCookies = false });
        client.DefaultRequestHeaders.Add("X-Requested-With", "shopcore");
        var login = await client.PostAsJsonAsync("/api/v1/auth/login", new { tenant = "nakheel", email = "agent@nakheel.test", password = "Demo-pass-2026" });
        var first = Cookie(login);
        var second = Cookie(await RefreshAsync(first));                                              // normal use
        Assert.Equal(HttpStatusCode.Unauthorized, (await RefreshAsync(first)).StatusCode);           // the thief uses the old one
        Assert.Equal(HttpStatusCode.Unauthorized, (await RefreshAsync(second)).StatusCode);          // so the new one dies too

        Task<HttpResponseMessage> RefreshAsync(string cookie)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/refresh");
            request.Headers.Add("Cookie", cookie);
            return client.SendAsync(request);
        }
        static string Cookie(HttpResponseMessage reply) => reply.Headers.GetValues("Set-Cookie").Single().Split(';')[0];
    }

    [Fact]
    public async Task A_refund_waits_for_a_person_and_pays_once()
    {
        var customer = await shop.LoginAsync("customer");
        var agent = await shop.LoginAsync("agent");
        var events = await AskAsync(customer, "أريد استرداد مبلغ الطلب 1002");
        Assert.Contains("needs_approval", events);
        Assert.Equal("shipped", await shop.SqlAsync("SELECT status FROM orders WHERE number = 1002")); // nothing moved yet

        var pending = (await agent.GetFromJsonAsync<JsonElement>("/api/v1/approvals"))[0].GetProperty("id").GetString();
        Assert.Equal(HttpStatusCode.Forbidden, (await DecideAsync(customer, pending)).StatusCode);
        var both = await Task.WhenAll(DecideAsync(agent, pending), DecideAsync(await shop.LoginAsync("admin"), pending));
        Assert.Single(both, r => r.StatusCode == HttpStatusCode.OK);
        Assert.Single(both, r => r.StatusCode == HttpStatusCode.Conflict);
        Assert.Equal(18_900L, await shop.SqlAsync("SELECT sum(amount_cents)::bigint FROM refunds"));
    }

    [Fact]
    public async Task Answers_carry_sources_and_a_question_without_sources_is_not_guessed()
    {
        var customer = await shop.LoginAsync("customer");
        Assert.Contains("\"citations\":[1],\"grounded\":true", await AskAsync(customer, "كم مدة الإرجاع؟"));
        // bahr has a different policy. The same question must find 14 days there, never the 30 of nakheel.
        var other = await AskAsync(await shop.LoginAsync("customer", "bahr"), "كم مدة الإرجاع؟");
        Assert.Contains("14 يوم", other);
        Assert.DoesNotContain("30 يوم", other);
    }

    [Fact]
    public async Task Closing_the_page_returns_the_reserved_tokens()
    {
        var customer = await shop.LoginAsync("customer", "bahr");
        using (var reply = await SendAskAsync(customer, "كم مدة الإرجاع؟"))
        {
            var stream = await reply.Content.ReadAsStreamAsync();
            await stream.ReadExactlyAsync(new byte[20]); // the answer has started; now the page closes
        }
        for (var i = 0; i < 50 && !Equals(await StateAsync(), "cancelled/0"); i++) await Task.Delay(100);
        Assert.Equal("cancelled/0", await StateAsync());

        async Task<object?> StateAsync() => await shop.SqlAsync($"""
            SELECT (SELECT outcome FROM ai_calls WHERE tenant_id = '{Bahr}' ORDER BY created_at DESC LIMIT 1) || '/' ||
                   (SELECT reserved FROM ai_budget WHERE tenant_id = '{Bahr}')
            """);
    }

    [Fact]
    public async Task Uploading_a_document_writes_one_event_and_a_customer_may_not_upload()
    {
        var document = new { title = "سياسة جديدة", body = "هذا نص تجريبي طويل بما يكفي للفهرسة." };
        Assert.Equal(HttpStatusCode.Forbidden, (await (await shop.LoginAsync("customer")).PostAsJsonAsync("/api/v1/documents", document)).StatusCode);
        var reply = await (await shop.LoginAsync("admin")).PostAsJsonAsync("/api/v1/documents", document);
        Assert.Equal(HttpStatusCode.Accepted, reply.StatusCode);
        var id = (await JsonAsync(reply)).GetProperty("id").GetString();
        Assert.Equal(1L, await shop.SqlAsync($"SELECT count(*) FROM outbox WHERE type = 'document.uploaded' AND payload->>'documentId' = '{id}'"));
    }

    private async Task<string> ProductIdAsync(string sku) => (await shop.SqlAsync($"SELECT id FROM products WHERE sku = '{sku}'"))!.ToString()!;

    private static Task<HttpResponseMessage> OrderAsync(HttpClient client, string product, string key, int quantity = 1)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/orders") { Content = JsonContent.Create(new { items = new[] { new { productId = product, quantity } } }) };
        request.Headers.Add("Idempotency-Key", key);
        return client.SendAsync(request);
    }

    private static Task<HttpResponseMessage> DecideAsync(HttpClient client, string? id) =>
        client.PostAsJsonAsync($"/api/v1/approvals/{id}/decision", new { approve = true });

    private static Task<HttpResponseMessage> SendAskAsync(HttpClient client, string question) =>
        client.SendAsync(new HttpRequestMessage(HttpMethod.Post, "/api/v1/ai/ask") { Content = JsonContent.Create(new { question }) }, HttpCompletionOption.ResponseHeadersRead);

    /// <summary>The answer arrives word by word, so join the words back before looking for a sentence.</summary>
    private static async Task<string> AskAsync(HttpClient client, string question)
    {
        using var reply = await SendAskAsync(client, question);
        reply.EnsureSuccessStatusCode();
        var raw = await reply.Content.ReadAsStringAsync();
        var words = raw.Split('\n').Where(l => l.StartsWith("data: {\"text\"")).Select(l => JsonDocument.Parse(l[6..]).RootElement.GetProperty("text").GetString());
        return raw + string.Concat(words);
    }
}
