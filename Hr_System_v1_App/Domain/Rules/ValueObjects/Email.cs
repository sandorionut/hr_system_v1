using System.Text.RegularExpressions;

namespace Domain.Rules.ValueObjects;

public partial class Email
{
    private static readonly Regex EmailRegex = EmailRegexFactory();

    [GeneratedRegex(@"^[^@\s]+@[^@\s]+\.[^@\s]+$",
        RegexOptions.Compiled | RegexOptions.CultureInvariant)]
    private static partial Regex EmailRegexFactory();

    public string Value { get; }

    private Email(string value) => Value = value;

    public static Email Create(string? raw)
    {
        var errors = new List<Error>();

        if (string.IsNullOrWhiteSpace(raw))
        {
            errors.Add(new Error("Email is required.", "Email"));
        }
        else
        {
            var v = raw.Trim().ToLowerInvariant();
            if (v.Length > 256) errors.Add(new Error("Email must be < 256 chars.", "Email"));
            if (!EmailRegex.IsMatch(v)) errors.Add(new Error("Email format is invalid.", "Email"));
            if (errors.Count == 0) return new Email(v);
        }

        throw new DomainValidationException(errors);
    }
}

