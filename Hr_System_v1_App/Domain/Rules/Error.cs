namespace Domain.Rules;

public sealed record Error(string? Message, string? Field = null);

