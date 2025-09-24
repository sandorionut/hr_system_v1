namespace Application.Security;

public interface ITokenRepository
{
    string GenerateToken(int userId, string email, string roleName);
}

