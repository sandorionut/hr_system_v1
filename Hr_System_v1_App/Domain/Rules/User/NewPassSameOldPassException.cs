namespace Domain.Rules.User;

public class NewPassSameOldPassException()
    : DomainException("New password must be different than old password.", 400);

