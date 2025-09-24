namespace Domain.Rules.Auth;

public class PasswordMatchException() :
    DomainException("Password is incorrect.", 400);

