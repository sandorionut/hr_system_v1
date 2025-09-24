namespace Domain.Rules.Auth;

public class UserNotFoundException()
    : DomainException("Email not found.", 404);

