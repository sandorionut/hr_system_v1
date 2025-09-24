namespace Application.Attendance.DTOs;

public sealed class ClockInOutDto
{
    public DateOnly Day { get; set; }
    public TimeOnly ClockIn { get; set; }
    public TimeOnly? ClockOut { get; set; }
    public int? MinutesWorked { get; set; }
}


