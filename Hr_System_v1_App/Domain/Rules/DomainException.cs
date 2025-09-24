namespace Domain.Rules;

public abstract class DomainException(string message, int statusCode) : Exception(message)
{
    public int StatusCode { get; } = statusCode;

    public virtual IReadOnlyList<Error> Errors => [];
}

