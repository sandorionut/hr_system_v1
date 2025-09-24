using Application.Admin.DTOs;

namespace Application.Admin;

public interface IAdminRepository
{
    Task CreateAdminAsync(CreateAdminDto createAdminDto);
    Task CreateUserAsync(CreateUserDto createUserDto);
    Task<List<AdminUserDetailsDto>> GetAllUserDetails();
    Task DeactivateUser(int userId);
    Task ReactivateUser(int userId);
    Task<AdminUserDetailsDto> GetUserDetails(string email);
    Task<List<DepartmentsDto>> GetDepartments();
    Task<List<PositionsDto>> GetPositions(string departmentName);
    Task<List<RolesDto>> GetRoles();
}

