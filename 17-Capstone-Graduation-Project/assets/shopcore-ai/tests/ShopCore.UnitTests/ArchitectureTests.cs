using NetArchTest.Rules;
using ShopCore.Application;
using ShopCore.Domain;

namespace ShopCore.UnitTests;

/// <summary>The drawing on the wall, checked on every build: arrows may only point inward.</summary>
public sealed class ArchitectureTests
{
    [Fact]
    public void Domain_knows_nobody() =>
        Check(Types.InAssembly(typeof(Order).Assembly).ShouldNot().HaveDependencyOnAny(
            "ShopCore.Application", "ShopCore.Infrastructure", "ShopCore.Api", "Microsoft.EntityFrameworkCore", "Microsoft.AspNetCore", "Npgsql"));

    [Fact]
    public void Application_does_not_know_the_database_or_the_web() =>
        Check(Types.InAssembly(typeof(Caller).Assembly).ShouldNot().HaveDependencyOnAny(
            "ShopCore.Infrastructure", "ShopCore.Api", "Microsoft.EntityFrameworkCore", "Microsoft.AspNetCore", "Npgsql", "OpenAI", "Anthropic"));

    private static void Check(ConditionList rule)
    {
        var result = rule.GetResult();
        Assert.True(result.IsSuccessful, "Wrong arrows from: " + string.Join(", ", result.FailingTypeNames ?? []));
    }
}
