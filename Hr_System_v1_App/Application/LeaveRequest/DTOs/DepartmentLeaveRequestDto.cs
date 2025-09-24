namespace Application.LeaveRequest.DTOs;

public sealed class DepartmentLeaveRequestDto
{
    public int Id { get; set; }
    public DateOnly StartDay { get; set; }
    public DateOnly EndDay { get; set; }
    public int Days { get; set; }
    public string? Reason { get; set; }
    public string Status { get; set; } = null!;
    public DateOnly DateOfRequest { get; set; }
    public string? EmployeeName { get; set; }
    public string EmployeeEmail { get; set; } = null!;
    public int UserId { get; set; }
}
