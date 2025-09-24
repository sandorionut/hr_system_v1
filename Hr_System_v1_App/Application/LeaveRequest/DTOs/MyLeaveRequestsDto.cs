using Domain.Enums;

namespace Application.LeaveRequest.DTOs;

public sealed class MyLeaveRequestsDto
{
    public DateOnly StartDay { get; set; }
    public DateOnly EndDay { get; set; }
    public int Days { get; set; }
    public string? Reason { get; set; }
    public string Status { get; set; } = null!;
    public DateOnly DateOfRequest { get; set; }
}

