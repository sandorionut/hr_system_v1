using Application.Auth;
using Application.Auth.DTOs;
using Application.Security;
using Domain.Rules;
using Domain.Rules.Auth;
using Infrastructure.Services.Security;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class AuthService(AppDbContext dbContext, ITokenRepository tokenService) : IAuthRepository
{
    public async Task<string> Login(LoginDto loginDto)
    {
        var user = await dbContext.Users
            .SingleOrDefaultAsync(u => u.Email == loginDto.Email)
                   ?? throw new UserNotFoundException();

        var roleName = await dbContext.Roles
            .Where(r => r.Id == user.RoleId)
            .Select(r => r.Name)
            .SingleOrDefaultAsync();

        if (string.IsNullOrEmpty(roleName))
            throw new RoleNotFoundException();

        var passwordMatch = PasswordEncrypting.VerifyPassword(loginDto.Password, user.Password);

        if (!passwordMatch)
            throw new PasswordMatchException();

        if (user.IsActive == false)
            throw new DomainValidationException(
            [
                new Error("Account is deactivated. Please contact your administrator.")
            ]);

        var token = tokenService.GenerateToken(user.Id, user.Email, roleName);
        return token;
    }
}

