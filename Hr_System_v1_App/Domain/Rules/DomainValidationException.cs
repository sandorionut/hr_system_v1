namespace Domain.Rules;

public sealed class DomainValidationException(IEnumerable<Error> errors)
    : DomainException("Validation failed.", statusCode: 400)
{
    private readonly List<Error> _errors = errors.ToList();

    public override IReadOnlyList<Error> Errors => _errors.AsReadOnly();
}

