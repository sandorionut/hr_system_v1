using Application.Admin;
using Application.Admin.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AdminController(IAdminRepository adminRepository) : ControllerBase
{
    [HttpPost("create/admin")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateAdmin(CreateAdminDto createAdminDto)
    {
        await adminRepository.CreateAdminAsync(createAdminDto);
        return Ok("Admin created.");
    }

    [HttpPost("create/user")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateUser(CreateUserDto createUserDto)
    {
        await adminRepository.CreateUserAsync(createUserDto);
        return Ok("User created.");
    }

    [HttpGet("all/users")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IReadOnlyList<AdminUserDetailsDto>>> GetAllUsers()
    {
        var users = await adminRepository.GetAllUserDetails();
        return Ok(users);
    }

    [HttpPut("deactivate/user/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeactivateUser(int id)
    {
        await adminRepository.DeactivateUser(id);
        return Ok($"The user with id {id} has been deactivated.");
    }

    [HttpPut("reactivate/user/{id:int}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ReactivateUser(int id)
    {
        await adminRepository.ReactivateUser(id);
        return Ok($"The user with id {id} has been reactivated.");
    }

    [HttpGet("user/{email}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUser(string email)
    {
        var userDetails = await adminRepository.GetUserDetails(email);
        return Ok(userDetails);
    }

    [HttpGet("departments")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IReadOnlyList<DepartmentsDto>>> GetDepartmentNames()
    {
        List<DepartmentsDto> departmentNames = await adminRepository.GetDepartments();
        return Ok(departmentNames);
    }

    [HttpGet("positions/{departmentName}")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<IReadOnlyList<PositionsDto>>> GetPositionNames(string departmentName)
    {
        List<PositionsDto> positionNames = await adminRepository.GetPositions(departmentName);
        return Ok(positionNames);
    }

    [HttpGet("roles")]
    [Authorize]
    public async Task<ActionResult<IReadOnlyList<RolesDto>>> GetRoleNames()
    {
        List<RolesDto> roleNames = await adminRepository.GetRoles();
        return Ok(roleNames);
    }
}

