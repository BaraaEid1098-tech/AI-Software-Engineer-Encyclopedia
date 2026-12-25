using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using Npgsql;
using ShopCore.Api.Auth;
using ShopCore.Application;

namespace ShopCore.Api.Realtime;

/// <summary>Each connection joins groups built from its token. A browser cannot choose a group by itself.</summary>
[Authorize]
public sealed class NotificationsHub : Hub
{
    public static string UserGroup(Guid tenant, Guid user) => $"user:{tenant}:{user}";
    public static string StaffGroup(Guid tenant) => $"staff:{tenant}";

    public override async Task OnConnectedAsync()
    {
        var caller = Context.User!.ToCaller();
        await Groups.AddToGroupAsync(Context.ConnectionId, UserGroup(caller.TenantId, caller.UserId));
        if (caller.IsStaff) await Groups.AddToGroupAsync(Context.ConnectionId, StaffGroup(caller.TenantId));
        await base.OnConnectedAsync();
    }
}

/// <summary>
/// Reads order events from the outbox and pushes them to open browsers.
/// An event can arrive twice (crash after sending, before saving), so the message says the new state, not "add one".
/// </summary>
public sealed class OutboxNotifier(NpgsqlDataSource database, IHubContext<NotificationsHub> hub, ILogger<OutboxNotifier> log) : BackgroundService
{
    private static readonly string[] Types = ["order.placed", "order.status_changed", "approval.requested"];
    private static readonly TimeSpan Pause = TimeSpan.FromMilliseconds(500);

    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        while (!stop.IsCancellationRequested)
        {
            try
            {
                if (await DrainAsync(stop) == 0) await Task.Delay(Pause, stop);
            }
            catch (OperationCanceledException) when (stop.IsCancellationRequested) { return; }
            catch (Exception e)
            {
                log.LogError(e, "Outbox round failed; trying again soon");
                await Task.Delay(TimeSpan.FromSeconds(3), stop);
            }
        }
    }

    private async Task<int> DrainAsync(CancellationToken ct)
    {
        var events = new List<(long Id, Guid Tenant, string Type, JsonElement Payload)>();
        await using (var claim = database.CreateCommand("SELECT id, tenant_id, type, payload FROM outbox_claim($1, 50, interval '30 seconds') ORDER BY id"))
        {
            claim.Parameters.Add(new() { Value = Types });
            await using var reader = await claim.ExecuteReaderAsync(ct);
            while (await reader.ReadAsync(ct))
                events.Add((reader.GetInt64(0), reader.GetGuid(1), reader.GetString(2), JsonSerializer.Deserialize<JsonElement>(reader.GetString(3))));
        }

        foreach (var e in events)
        {
            try
            {
                var staff = hub.Clients.Group(NotificationsHub.StaffGroup(e.Tenant));
                await staff.SendAsync(e.Type, e.Payload, ct);
                if (e.Payload.TryGetProperty("userId", out var user))
                    await hub.Clients.Group(NotificationsHub.UserGroup(e.Tenant, user.GetGuid())).SendAsync(e.Type, e.Payload, ct);
                await RunAsync("SELECT outbox_complete($1)", ct, e.Id);
                Telemetry.OutboxEvents.Add(1, new("type", e.Type), new("result", "ok"));
            }
            catch (Exception error) when (!ct.IsCancellationRequested)
            {
                log.LogWarning(error, "Event {Id} failed", e.Id);
                await RunAsync("SELECT outbox_fail($1, $2)", ct, e.Id, error.Message);
                Telemetry.OutboxEvents.Add(1, new("type", e.Type), new("result", "failed"));
            }
        }
        return events.Count;
    }

    private async Task RunAsync(string sql, CancellationToken ct, params object[] values)
    {
        await using var command = database.CreateCommand(sql);
        foreach (var value in values) command.Parameters.Add(new() { Value = value });
        await command.ExecuteNonQueryAsync(ct);
    }
}

/// <summary>Every minute, give back tokens that belong to answers whose server died.</summary>
public sealed class ReservationSweeper(NpgsqlDataSource database, ILogger<ReservationSweeper> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromMinutes(1));
        while (await timer.WaitForNextTickAsync(stop))
        {
            try
            {
                await using var command = database.CreateCommand("SELECT release_stale_reservations(interval '10 minutes')");
                if (await command.ExecuteScalarAsync(stop) is int released and > 0)
                    log.LogWarning("Released stale reservations for {Count} tenant months", released);
            }
            catch (Exception e) when (!stop.IsCancellationRequested) { log.LogError(e, "Sweeper failed"); }
        }
    }
}
