using Application.User;
using Application.User.DTOs;
using Domain.Entities;
using Domain.Rules;
using Domain.Rules.Auth;
using Domain.Rules.User;
using Domain.Rules.ValueObjects;
using Infrastructure.Services.Security;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class UserService(AppDbContext dbContext) : IUserRepository
{
    public async Task<User> GetUser(int userId)
    {
        return await dbContext.Users
            .Where(u => u.Id == userId)
            .SingleOrDefaultAsync() ?? throw new UserNotFoundException();
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordDto changePasswordDto)
    {
        var user = await GetUser(userId);

        if (!string.Equals(changePasswordDto.NewPassword, changePasswordDto.ConfirmPassword))
            throw new NewPassConfPassNotSameException();

        var samePass = PasswordEncrypting.VerifyPassword(changePasswordDto.NewPassword, user.Password);

        if (samePass)
            throw new NewPassSameOldPassException();

        var passVo = Password.Create(changePasswordDto.NewPassword);

        var hashedPass = PasswordEncrypting.HashPassword(passVo.Value);

        user.Password = hashedPass;

        await dbContext.SaveChangesAsync();
    }

    public async Task<ChangeProfileDetailsDto> ChangeProfileAsync(int userId, ChangeProfileDetailsDto changeProfileDetailsDto)
    {
        var user = await GetUser(userId);

        var errors = new List<Error>();

        var newFirst = string.Empty;
        var newLast = string.Empty;

        if (changeProfileDetailsDto.FirstName is not null)
            newFirst = changeProfileDetailsDto.FirstName.Trim();

        if (changeProfileDetailsDto.LastName is not null)
            newLast = changeProfileDetailsDto.LastName.Trim();

        var changed = false;

        if (!string.IsNullOrEmpty(changeProfileDetailsDto.FirstName) &&
            !string.Equals(user.FirstName, newFirst))
            if (newFirst.Length < 2)
                errors.Add(new Error("First name must have at least 2 characters", "First Name"));
            else if (newFirst.Length > 30)
                errors.Add(new Error("First name must have less than 30 characters", "First Name"));
            else
            {
                user.FirstName = newFirst;
                changed = true;
            }

        if (!string.IsNullOrEmpty(changeProfileDetailsDto.LastName) &&
            !string.Equals(user.LastName, newLast))
            if (newLast.Length < 2)
                errors.Add(new Error("Last name must have at least 2 characters", "Last Name"));
            else if (newLast.Length > 30)
                errors.Add(new Error("Last name must have less than 30 characters", "Last Name"));
            else
            {
                user.LastName = newLast;
                changed = true;
            }

        if (!string.IsNullOrEmpty(changeProfileDetailsDto.Email) &&
            !string.Equals(user.Email, changeProfileDetailsDto.Email))
        {
            var emailVo = Email.Create(changeProfileDetailsDto.Email);
            user.Email = emailVo.Value;
            changed = true;
        }

        if (errors.Count > 0)
            throw new DomainValidationException(errors);

        if (changed)
            await dbContext.SaveChangesAsync();

        return new ChangeProfileDetailsDto
        {
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email
        };
    }

    public async Task<AccountDetailsDto> GetAccountDetailsAsync(int userId)
    {
        var user = await GetUser(userId);

        return new AccountDetailsDto
        {
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email
        };
    }

    public async Task<BranchDetailsDto> GetBranchDetailsAsync(int userId)
    {
        var user = await GetUser(userId);

        return new BranchDetailsDto
        {
            DepartmentName = user.Department.Name,
            PositionName = user.Position.Name
        };
    }

    public async Task<UserDetailsDto> GetUserDetailsAsync(int userId)
    {
        var user = await GetUser(userId);

        var departmentName = await dbContext.Departments
            .Where(d => d.Id == user.DepartmentId)
            .Select(d => d.Name)
            .SingleOrDefaultAsync();

        var positionName = await dbContext.Positions
            .Where(p => p.Id == user.PositionId)
            .Select(p => p.Name)
            .SingleOrDefaultAsync();

        return new UserDetailsDto
        {
            Id = userId,
            FirstName = user.FirstName,
            LastName = user.LastName,
            Email = user.Email,
            Department = departmentName,
            Position = positionName,
            IsActive = user.IsActive,
            RoleId = user.RoleId
        };
    }
}

