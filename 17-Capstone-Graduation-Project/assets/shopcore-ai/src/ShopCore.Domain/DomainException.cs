namespace ShopCore.Domain;

/// <summary>A business rule said no. <paramref name="code"/> is stable, so the UI and tests can rely on it.</summary>
public sealed class DomainException(string code, string message) : Exception(message)
{
    public string Code { get; } = code;
}
