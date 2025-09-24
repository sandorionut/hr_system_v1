using Application.LeaveRequest;
using Application.LeaveRequest.DTOs;
using Domain.Enums;
using Domain.Rules;
using Domain.Rules.Auth;
using Domain.Rules.LeaveRequest;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class LeaveRequestService(AppDbContext dbContext) : ILeaveRequestRepository
{
    public async Task CreateNewLeaveRequestAsync(int userId, CreateNewLeaveRequestDto createNewLeaveRequestDto)
    {
        var errors = new List<Error>();
        var today = DateOnly.FromDateTime(DateTime.Now);

        if (createNewLeaveRequestDto.StartDay < today)
            errors.Add(new Error("Start day cannot be in the past", "startDay"));

        if (createNewLeaveRequestDto.StartDay > createNewLeaveRequestDto.EndDay)
            errors.Add(new Error("Start day must be before or equal to end day", "period"));

        if (string.IsNullOrEmpty(createNewLeaveRequestDto.Reason))
            createNewLeaveRequestDto.Reason = string.Empty;

        var reason = createNewLeaveRequestDto.Reason.Trim();

        if (reason.Length > 50)
            errors.Add(new Error("Reason must be at most 50 characters", "reason"));

        if (errors.Count > 0)
            throw new DomainValidationException(errors);

        var overlaps = await dbContext.LeaveRequests
            .AnyAsync(l =>
                l.UserId == userId &&
                l.Status != LeaveStatus.Rejected &&
                l.StartDay <= createNewLeaveRequestDto.EndDay &&
                l.EndDay >= createNewLeaveRequestDto.StartDay);

        if (overlaps)
            throw new DomainValidationException([
                new Error("Request period overlaps an existing leave.","period")
            ]);

        var newLeaveRequest = new Domain.Entities.LeaveRequest
        {
            UserId = userId,
            StartDay = createNewLeaveRequestDto.StartDay,
            EndDay = createNewLeaveRequestDto.EndDay,
            DateOfRequest = today,
            Reason = createNewLeaveRequestDto.Reason
        };

        var user = await dbContext.Users
            .SingleOrDefaultAsync(u => u.Id == userId)
                   ?? throw new UserNotFoundException();

        var roleName = await dbContext.Roles
            .Where(r => r.Id == user.RoleId)
            .Select(r => r.Name)
            .FirstOrDefaultAsync();

        if (string.Equals(roleName, "Manager"))
            newLeaveRequest.Status = LeaveStatus.Approved;

        await dbContext.LeaveRequests.AddAsync(newLeaveRequest);
        await dbContext.SaveChangesAsync();
    }

    public async Task ApproveLeaveRequestAsync(int requestId, int managerId)
    {
        var request = await dbContext.LeaveRequests
            .SingleOrDefaultAsync(l => l.Id == requestId)
                      ?? throw new LeaveRequestNotFoundException();

        var employeeDepartmentId = await dbContext.Users
            .Where(e => e.Id == request.UserId)
            .Select(e => e.DepartmentId)
            .SingleOrDefaultAsync();

        var managerDepartmentId = await dbContext.Users
            .Where(m => m.Id == managerId)
            .Select(m => m.DepartmentId)
            .SingleOrDefaultAsync();

        if (employeeDepartmentId != managerDepartmentId)
            throw new ManagerCantApproveLRException("approve");

        if (request.Status != LeaveStatus.Pending)
            throw new DomainValidationException([
                new Error("Request is not pending.", "status")
            ]);

        request.Status = LeaveStatus.Approved;

        await dbContext.SaveChangesAsync();
    }

    public async Task RejectLeaveRequestAsync(int requestId, int managerId)
    {
        var request = await dbContext.LeaveRequests
            .SingleOrDefaultAsync(l => l.Id == requestId)
                      ?? throw new LeaveRequestNotFoundException();

        var employeeDepartmentId = await dbContext.Users
            .Where(e => e.Id == request.UserId)
            .Select(e => e.DepartmentId)
            .SingleOrDefaultAsync();

        var managerDepartmentId = await dbContext.Users
            .Where(m => m.Id == managerId)
            .Select(m => m.DepartmentId)
            .SingleOrDefaultAsync();

        if (employeeDepartmentId != managerDepartmentId)
            throw new ManagerCantApproveLRException("reject");

        if (request.Status != LeaveStatus.Pending)
            throw new DomainValidationException([
                new Error("Request is not pending.", "status")
            ]);

        request.Status = LeaveStatus.Rejected;

        await dbContext.SaveChangesAsync();
    }

    public async Task<IReadOnlyList<MyLeaveRequestsDto>> GetLeaveRequestsAsync(int userId)
    {
        var rows = await dbContext.LeaveRequests
            .Where(l => l.UserId == userId)
            .OrderBy(l => l.DateOfRequest)
            .Select(l => new { l.StartDay, l.EndDay, l.Reason, l.Status, l.DateOfRequest })
            .ToListAsync();

        var result = rows
            .Select(l => new MyLeaveRequestsDto
            {
                StartDay = l.StartDay,
                EndDay = l.EndDay,
                Reason = l.Reason,
                Status = l.Status.ToString(),
                DateOfRequest = l.DateOfRequest,
                Days = l.EndDay.DayNumber - l.StartDay.DayNumber + 1,
            })
            .ToList();

        return result;
    }

    public async Task<IReadOnlyList<DepartmentLeaveRequestDto>> GetDepartmentLeaveRequests(int managerId)
    {
        var managerDepartmentId = await dbContext.Users
            .Where(u => u.Id == managerId)
            .Select(u => u.DepartmentId)
            .SingleOrDefaultAsync();

        var leaveRequests = await dbContext.LeaveRequests
            .Include(l => l.User)
            .Where(l => l.User.DepartmentId == managerDepartmentId)
            .Select(l => new
            {
                l.Id,
                l.StartDay,
                l.EndDay,
                l.Reason,
                l.Status,
                l.DateOfRequest,
                l.User
            })
            .ToListAsync();

        var result = leaveRequests
            .Select(l => new DepartmentLeaveRequestDto
            {
                Id = l.Id,
                StartDay = l.StartDay,
                EndDay = l.EndDay,
                Days = l.EndDay.DayNumber - l.StartDay.DayNumber + 1,
                Reason = l.Reason,
                Status = l.Status.ToString(),
                DateOfRequest = l.DateOfRequest,
                EmployeeName = $"{l.User.FirstName} {l.User.LastName}",
                EmployeeEmail = l.User.Email,
                UserId = l.User.Id
            })
            .ToList();

        return result;
    }
}

