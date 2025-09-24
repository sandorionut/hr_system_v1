using Application.User.DTOs;

namespace Application.User;

public interface IUserRepository
{
    Task ChangePasswordAsync(int userId, ChangePasswordDto changePasswordDto);
    Task<ChangeProfileDetailsDto> ChangeProfileAsync(int userId, ChangeProfileDetailsDto changeProfileDetailsDto);
    Task<AccountDetailsDto> GetAccountDetailsAsync(int userId);
    Task<BranchDetailsDto> GetBranchDetailsAsync(int userId);
    Task<UserDetailsDto> GetUserDetailsAsync(int userId);
}

