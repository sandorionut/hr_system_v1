using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Application.Auth.DTOs;
using Application.Security;

namespace Infrastructure.Services.Security;

public class TokenService(IOptions<JwtOptions> jwtOptions, SigningCredentials credentials) : ITokenRepository
{
    private readonly JwtOptions _jwtOptions = jwtOptions.Value;

    public string GenerateToken(int userId, string email, string roleName)
    {
        var tokenHandler = new JwtSecurityTokenHandler();

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new(JwtRegisteredClaimNames.Email, email),
            new(ClaimTypes.NameIdentifier, userId.ToString()),
            new(ClaimTypes.Role, roleName)
        };

        var jwt = new JwtSecurityToken(
            issuer: _jwtOptions.Issuer,
            audience: _jwtOptions.Audience,
            claims: claims,
            notBefore: DateTime.UtcNow,
            expires: DateTime.UtcNow.AddMinutes(_jwtOptions.AccessTokenMinutes),
            signingCredentials: credentials
        );

        return tokenHandler.WriteToken(jwt);
    }
}