using Application.Auth.DTOs;

namespace Application.Auth;

public interface IAuthRepository
{
    Task<string> Login(LoginDto loginDto);
}

