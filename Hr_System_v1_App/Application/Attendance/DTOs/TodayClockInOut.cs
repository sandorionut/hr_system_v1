namespace Application.Attendance.DTOs;

public sealed class TodayClockInOut
{
    public TimeOnly ClockIn { get; set; }
    public TimeOnly? ClockOut { get; set; }
    public int? MinutesWorked { get; set; }
}

