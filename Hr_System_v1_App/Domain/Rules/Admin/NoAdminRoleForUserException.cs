namespace Domain.Rules.Admin;

public class NoAdminRoleForUserException()
    : DomainException("Users can't have admin role.", 400);

