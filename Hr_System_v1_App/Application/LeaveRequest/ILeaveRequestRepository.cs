using Application.LeaveRequest.DTOs;

namespace Application.LeaveRequest;

public interface ILeaveRequestRepository
{
    Task CreateNewLeaveRequestAsync(int userId, CreateNewLeaveRequestDto createNewLeaveRequestDto);
    Task ApproveLeaveRequestAsync(int requestId, int managerId);
    Task RejectLeaveRequestAsync(int requestId, int managerId);
    Task<IReadOnlyList<MyLeaveRequestsDto>> GetLeaveRequestsAsync(int userId);
    Task<IReadOnlyList<DepartmentLeaveRequestDto>> GetDepartmentLeaveRequests(int managerId);
}

