using Application.Admin;
using Application.Admin.DTOs;
using Domain.Entities;
using Domain.Rules;
using Domain.Rules.Admin;
using Domain.Rules.Auth;
using Domain.Rules.ValueObjects;
using Infrastructure.Services.Security;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class AdminService(AppDbContext dbContext) : IAdminRepository
{
    public async Task CreateAdminAsync(CreateAdminDto createAdminDto)
    {
        var adminRole = await dbContext.Roles
            .SingleOrDefaultAsync(r => r.Name == "Admin");

        if (adminRole == null)
        {
            adminRole = new Role { Name = "Admin" };
            dbContext.Roles.Add(adminRole);
            await dbContext.SaveChangesAsync();
        }

        var emailExist = await dbContext.Users
            .AnyAsync(u => u.Email == createAdminDto.Email);

        if (emailExist)
            throw new EmailAlreadyExistsException();

        var emailVo = Email.Create(createAdminDto.Email);

        var passwordVo = Password.Create(createAdminDto.Password);
        var hashedPassword = PasswordEncrypting.HashPassword(passwordVo.Value);

        var user = new User
        {
            Email = emailVo.Value,
            Password = hashedPassword,
            DepartmentId = null,
            PositionId = null,
            FirstName = null,
            LastName = null,
            HireDate = null,
            RoleId = adminRole.Id
        };

        await dbContext.Users.AddAsync(user);
        await dbContext.SaveChangesAsync();
    }

    public async Task CreateUserAsync(CreateUserDto createUserDto)
    {
        var emailExist = await dbContext.Users
            .AnyAsync(u => u.Email == createUserDto.Email);

        if (emailExist)
            throw new EmailAlreadyExistsException();

        var emailVo = Email.Create(createUserDto.Email);

        var passwordVo = Password.Create(createUserDto.Password);
        var hashedPassword = PasswordEncrypting.HashPassword(passwordVo.Value);

        var userRole = await dbContext.Roles
            .Where(r => r.Id == createUserDto.RoleId)
            .Select(r => r.Name)
            .SingleOrDefaultAsync() ?? throw new RoleNotFoundException();

        if (string.Equals(userRole, "Admin"))
            throw new NoAdminRoleForUserException();

        int? departmentId = createUserDto.DepartmentId;
        int? positionId = createUserDto.PositionId;

        if (departmentId is null || positionId is null)
            throw new DomainValidationException([
                new Error("Department is required for employees.", "departmentId"),
                new Error("Position is required for employees.", "positionId")
            ]);

        var departmentExists = await dbContext.Departments
            .SingleOrDefaultAsync(d => d.Id == createUserDto.DepartmentId)
                               ?? throw new DepartmentNotFoundException(); ;

        var positionExists = await dbContext.Positions
            .SingleOrDefaultAsync(p => p.Id == createUserDto.PositionId)
                             ?? throw new PositonNotFound();

        if (positionExists.DepartmentId != departmentExists.Id)
            throw new DomainValidationException([
                new Error("Position does not belong to the selected department.", "positionId")
            ]);

        var user = new User
        {
            Email = emailVo.Value,
            Password = hashedPassword,
            RoleId = createUserDto.RoleId,
            DepartmentId = createUserDto.DepartmentId,
            PositionId = createUserDto.PositionId,
            HireDate = DateOnly.FromDateTime(DateTime.UtcNow)
        };

        await dbContext.Users.AddAsync(user);
        await dbContext.SaveChangesAsync();
    }

    public async Task<List<AdminUserDetailsDto>> GetAllUserDetails()
    {
        var userDetailsList = await dbContext.Users
            .Where(u => u.Role.Name != "Admin")
            .Select(u => new AdminUserDetailsDto
            {
                Id = u.Id,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                Department = u.Department.Name,
                Position = u.Position.Name,
                Role = u.Role.Name,
                IsActive = u.IsActive ?? true
            })
            .ToListAsync();

        return userDetailsList;
    }

    public async Task DeactivateUser(int userId)
    {
        var user = await dbContext.Users
            .SingleOrDefaultAsync(u => u.Id == userId)
                   ?? throw new UserNotFoundException();

        if (user.IsActive == false)
            throw new DomainValidationException(
            [
                new Error("User is already deactivated.", "IsActive")
            ]);

        user.IsActive = false;
        await dbContext.SaveChangesAsync();
    }
    public async Task ReactivateUser(int userId)
    {
        var user = await dbContext.Users
            .SingleOrDefaultAsync(u => u.Id == userId)
                   ?? throw new UserNotFoundException();

        if (user.IsActive == true)
            throw new DomainValidationException(
            [
                new Error("User is already activated.", "IsActive")
            ]);

        user.IsActive = true;
        await dbContext.SaveChangesAsync();
    }

    public async Task<AdminUserDetailsDto> GetUserDetails(string email)
    {
        var user = await dbContext.Users
            .Where(u => u.Email == email)
            .Select(u => new AdminUserDetailsDto
            {
                Id = u.Id,
                FirstName = u.FirstName,
                LastName = u.LastName,
                Email = u.Email,
                Department = u.Department.Name,
                Position = u.Position.Name,
                Role = u.Role.Name,
                IsActive = u.IsActive ?? true
            })
            .SingleOrDefaultAsync() ?? throw new UserNotFoundException();

        return user;
    }

    public async Task<List<DepartmentsDto>> GetDepartments()
    {
        var departmentNames = await dbContext.Departments
            .Select(d => new DepartmentsDto
            {
                Id = d.Id,
                DepartmentName = d.Name
            })
            .ToListAsync();

        return departmentNames;
    }

    public async Task<List<PositionsDto>> GetPositions(string departmentName)
    {
        var positionNames = await dbContext.Positions
            .Where(p => p.Department.Name == departmentName)
            .Select(p => new PositionsDto
            {
                Id = p.Id,
                PositionName = p.Name
            })
            .ToListAsync();

        return positionNames;
    }

    public async Task<List<RolesDto>> GetRoles()
    {
        var roleNames = await dbContext.Roles
            .Select(r => new RolesDto
            {
                Id = r.Id,
                RoleName = r.Name
            }
            )
            .ToListAsync();

        return roleNames;
    }
}


