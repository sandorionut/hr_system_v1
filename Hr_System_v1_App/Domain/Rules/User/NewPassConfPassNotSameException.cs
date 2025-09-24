namespace Domain.Rules.User;

public class NewPassConfPassNotSameException()
    : DomainException("New password and confirm password are different.", 400);