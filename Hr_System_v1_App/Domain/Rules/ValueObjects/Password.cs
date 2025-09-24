using System.Text.RegularExpressions;

namespace Domain.Rules.ValueObjects;

public sealed class Password
{
    public string Value { get; }

    private Password(string value) => Value = value;

    public static Password Create(string? raw)
    {
        var errors = new List<Error>();

        if (string.IsNullOrWhiteSpace(raw))
        {
            errors.Add(new Error("Password is required.", "Password"));
        }
        else
        {
            var v = raw;
            if (v.Length < 6) errors.Add(new("Must be at least 6 characters.", "Password"));
            if (!Regex.IsMatch(v, "[A-Z]")) errors.Add(new Error("Needs an uppercase letter.", "Password"));
            if (!Regex.IsMatch(v, "[a-z]")) errors.Add(new Error("Needs a lowercase letter.", "Password"));
            if (!Regex.IsMatch(v, "[0-9]")) errors.Add(new Error("Needs a digit.", "Password"));
            if (errors.Count == 0) return new Password(v);
        }

        throw new DomainValidationException(errors);
    }
}

