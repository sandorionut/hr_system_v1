using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Application.Attendance;
using Application.Attendance.DTOs;

namespace WebApi.Controllers;

[ApiController]
[Route("api/[controller]/me")]
public class AttendanceController(IAttendanceRepository attendanceRepository) : ControllerBase
{
    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("clock-in")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> ClockIn()
    {
        var clockInOutDetails = await attendanceRepository.ClockInAsync(UserId);
        return Ok(clockInOutDetails);
    }

    [HttpPost("clock-out")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> ClockOut()
    {
        var clockInOutDetails = await attendanceRepository.ClockOutAsync(UserId);
        return Ok(clockInOutDetails);
    }

    [HttpGet("today-attendance")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<ActionResult<IReadOnlyList<TodayClockInOut>>> GetTodayAttendance()
    {
        var items = await attendanceRepository.TodayClockInOutAsync(UserId);
        return Ok(items);
    }

    [HttpGet("hours-worked-today")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> HoursWorkedToday()
    {
        var hours = await attendanceRepository.TodayHoursWorked(UserId);
        return Ok(hours);
    }

    [HttpGet("hours-worked-this-month")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> GetThisMonthsHoursWorked()
    {
        var hours = await attendanceRepository.HoursThisMonthWorked(UserId);
        return Ok(hours);
    }

    [HttpGet("hours-worked-this-week")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> GetThisWeeksHoursWorked()
    {
        var hours = await attendanceRepository.HoursThisWeekWorked(UserId);
        return Ok(hours);
    }

    [HttpGet("progress-percentage")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> GetProgressPercentage()
    {
        var percentage = await attendanceRepository.WeeklyHoursProgressPercentage(UserId);
        return Ok(percentage);
    }

    [HttpGet("last-week-hours-overview")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<ActionResult<IReadOnlyList<double>>> GetLastWeekHoursOverview()
    {
        var lastWeekList = await attendanceRepository.LastWeekHoursOverview(UserId);
        return Ok(lastWeekList);
    }

    [HttpGet("worked-days")]
    [Authorize(Roles = "Employee, Manager")]
    public async Task<IActionResult> GetNumberOfWorkedDays()
    {
        var workedDays = await attendanceRepository.AttendanceThisWeek(UserId);
        return Ok(workedDays);
    }
}

