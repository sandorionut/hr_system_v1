namespace Domain.Rules.Auth;

public class EmailAlreadyExistsException() :
    DomainException("Email already exists.", statusCode: 400);

