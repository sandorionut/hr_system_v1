namespace Application.LeaveRequest.DTOs;

public sealed class CreateNewLeaveRequestDto
{
    public DateOnly StartDay { get; set; }
    public DateOnly EndDay { get; set; }
    public string? Reason { get; set; }
}

