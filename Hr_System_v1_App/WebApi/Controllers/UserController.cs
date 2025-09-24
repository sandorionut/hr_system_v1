using System.Security.Claims;
using Application.User;
using Application.User.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]/me")]
public class UserController(IUserRepository userRepository) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword(ChangePasswordDto changePasswordDto)
    {
        await userRepository.ChangePasswordAsync(UserId, changePasswordDto);
        return Ok("Password changed successfully.");
    }

    [HttpPut("change-account-details")]
    [Authorize]
    public async Task<IActionResult> ChangeProfileDetails(ChangeProfileDetailsDto changeProfileDetailsDto)
    {
        var changeProfileDetails = await userRepository.ChangeProfileAsync(UserId, changeProfileDetailsDto);
        return Ok(changeProfileDetails);
    }

    [HttpGet("account-details")]
    [Authorize]
    public async Task<IActionResult> GetAccountDetails()
    {
        var accountDetails = await userRepository.GetAccountDetailsAsync(UserId);
        return Ok(accountDetails);
    }

    [HttpGet("branch-details")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> GetBranchDetails()
    {
        var branchDetails = await userRepository.GetBranchDetailsAsync(UserId);
        return Ok(branchDetails);
    }

    [HttpGet]
    [Authorize]
    public async Task<IActionResult> GetUserDetails()
    {
        var userDetailsDto = await userRepository.GetUserDetailsAsync(UserId);
        return Ok(userDetailsDto);
    }
}

