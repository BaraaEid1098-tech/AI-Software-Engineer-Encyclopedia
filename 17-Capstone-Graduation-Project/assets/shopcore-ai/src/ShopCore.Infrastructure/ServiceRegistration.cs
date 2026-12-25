using System.ClientModel;
using Anthropic;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.AI;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using OpenAI;
using ShopCore.Application;
using ShopCore.Application.Assistant;
using ShopCore.Infrastructure.Ai;
using ShopCore.Infrastructure.Data;
using StackExchange.Redis;

namespace ShopCore.Infrastructure;

public static class ServiceRegistration
{
    public static IServiceCollection AddShopCore(this IServiceCollection services, IConfiguration config)
    {
        services.AddSingleton(TimeProvider.System);
        services.AddDbContextFactory<ShopDb>(o => o
            .UseNpgsql(Required(config, "ConnectionStrings:Postgres"))
            .UseSnakeCaseNamingConvention());
        services.AddSingleton<IConnectionMultiplexer>(_ =>
        {
            var redis = ConfigurationOptions.Parse(Required(config, "ConnectionStrings:Redis"));
            redis.AbortOnConnectFail = false; // the shop must open even when the cache is down
            redis.AsyncTimeout = redis.SyncTimeout = 500;
            return ConnectionMultiplexer.Connect(redis);
        });

        services.AddSingleton<TenantDb>();
        services.AddSingleton<CatalogCache>();
        services.AddSingleton<ICatalog, Catalog>();
        services.AddSingleton<IOrders, Orders>();
        services.AddSingleton<IApprovals, Approvals>();
        services.AddSingleton<ISupport, Support>();
        services.AddSingleton<IAiBudget, AiBudget>();
        services.AddSingleton<IConversations, Conversations>();
        services.AddTransient<IKnowledge, Knowledge>();

        services.AddHttpClient<AiWorkerClient>(c => c.BaseAddress = new Uri(Required(config, "AiWorker:Url")))
            .AddStandardResilienceHandler(o => // safe to retry: these three calls only read
            {
                o.AttemptTimeout.Timeout = TimeSpan.FromSeconds(3);
                o.TotalRequestTimeout.Timeout = TimeSpan.FromSeconds(8);
            });
        services.AddTransient<IIntentClassifier>(sp => sp.GetRequiredService<AiWorkerClient>());

        services.AddOptions<AssistantOptions>().Bind(config.GetSection("Assistant"));
        services.AddSingleton(BuildChatClient);
        services.AddTransient<ToolGateway>();
        services.AddTransient<AskAssistant>();
        return services;
    }

    /// <summary>The rest of the code sees only IChatClient. Changing the provider is a setting, not a rewrite.</summary>
    private static IChatClient BuildChatClient(IServiceProvider sp)
    {
        var o = sp.GetRequiredService<IOptions<AssistantOptions>>().Value;
        var demo = new DemoChatClient(TimeSpan.FromMilliseconds(o.Provider == "demo" ? 15 : 0));
        IChatClient chosen = o.Provider switch
        {
            "demo" => demo,
            // Works with every server that speaks the OpenAI protocol, including local ones such as Ollama or vLLM.
            "openai" => new OpenAIClient(new ApiKeyCredential(o.ApiKey ?? "local"),
                    new OpenAIClientOptions { Endpoint = o.Endpoint is null ? null : new Uri(o.Endpoint) })
                .GetChatClient(o.MainModel).AsIChatClient(),
            // The official SDK implements IChatClient itself, so no adapter is needed.
            "anthropic" => (o.ApiKey is null ? new AnthropicClient() : new AnthropicClient { ApiKey = o.ApiKey })
                .AsIChatClient(o.MainModel, defaultMaxOutputTokens: o.MaxOutputTokens),
            _ => throw new InvalidOperationException($"Unknown Assistant:Provider '{o.Provider}'"),
        };
        if (o.Provider != "demo")
            chosen = new FallbackChatClient(chosen, demo, "demo-main", sp.GetRequiredService<ILogger<FallbackChatClient>>());
        return new ChatClientBuilder(chosen).UseOpenTelemetry(sourceName: Telemetry.Name).Build();
    }

    private static string Required(IConfiguration config, string key) =>
        config[key] is { Length: > 0 } value ? value : throw new InvalidOperationException($"Missing setting {key}");
}
