using Application.Attendance.DTOs;

namespace Application.Attendance;

public interface IAttendanceRepository
{
    Task<ClockInOutDto> ClockInAsync(int userId);
    Task<ClockInOutDto> ClockOutAsync(int userId);
    Task<IReadOnlyList<TodayClockInOut>> TodayClockInOutAsync(int userId);
    Task<double> TodayHoursWorked(int userId);
    Task<double> HoursThisMonthWorked(int userId);
    Task<double> HoursThisWeekWorked(int userId);
    Task<double> WeeklyHoursProgressPercentage(int userId);
    Task<List<double>> LastWeekHoursOverview(int userId);
    Task<int> AttendanceThisWeek(int userId);
}

