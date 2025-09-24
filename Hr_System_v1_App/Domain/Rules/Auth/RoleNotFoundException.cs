namespace Domain.Rules.Auth;

public class RoleNotFoundException()
    : DomainException("Role not found.", 404);

