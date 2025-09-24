using Application.Attendance;
using Application.Attendance.DTOs;
using Domain.Rules;
using Domain.Rules.Attendance;
using Microsoft.EntityFrameworkCore;

namespace Infrastructure.Services;

public class AttendanceService(AppDbContext dbContext) : IAttendanceRepository
{
    private static readonly TimeOnly WorkStart = new(8, 0);
    private static readonly TimeOnly WorkEnd = new(16, 0);

    public async Task<ClockInOutDto> ClockInAsync(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);
        var nowT = TimeOnly.FromDateTime(DateTime.Now);

        if (today.DayOfWeek == DayOfWeek.Saturday || today.DayOfWeek == DayOfWeek.Sunday)
            throw new DomainValidationException([
                new Error("Clock-in is not allowed on weekends.", "clockIn")
            ]);

        var openClockIn = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.ClockOut == null)
            .OrderBy(a => a.Day)
            .FirstOrDefaultAsync();

        if (openClockIn != null && openClockIn.Day < today)
        {
            var outTime = WorkEnd;
            var inDt = openClockIn.Day.ToDateTime(openClockIn.ClockIn);
            var outDt = openClockIn.Day.ToDateTime(outTime);
            if (outDt < inDt) outDt = outDt.AddDays(1);
            openClockIn.ClockOut = outTime;
            openClockIn.MinutesWorked = (int)Math.Round((outDt - inDt).TotalMinutes);
            await dbContext.SaveChangesAsync();
        }

        var openExists = await dbContext.Attendances
            .AnyAsync(a => a.UserId == userId && a.ClockOut == null);

        if (openExists)
            throw new ClockInAlreadyOpenException();

        if (nowT < WorkStart || nowT > WorkEnd)
            throw new DomainValidationException([
            new Error("Clock-in is allowed only between 08:00 and 16:00.", "clockIn")
        ]);

        var entry = new Domain.Entities.Attendance
        {
            UserId = userId,
            Day = today,
            ClockIn = nowT
        };

        await dbContext.Attendances.AddAsync(entry);
        await dbContext.SaveChangesAsync();

        return new ClockInOutDto
        {
            Day = entry.Day,
            ClockIn = entry.ClockIn,
            ClockOut = entry.ClockOut,
            MinutesWorked = entry.MinutesWorked
        };
    }

    public async Task<ClockInOutDto> ClockOutAsync(int userId)
    {
        var entry = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.ClockOut == null)
            .OrderByDescending(a => a.Day)
            .ThenByDescending(a => a.ClockIn)
            .FirstOrDefaultAsync() ?? throw new ClockOutException(); ;

        var today = DateOnly.FromDateTime(DateTime.Now);
        var nowT = TimeOnly.FromDateTime(DateTime.Now);

        var outTime =
            (today > entry.Day) ? WorkEnd :
            (nowT > WorkEnd) ? WorkEnd :
            nowT;

        var inDt = entry.Day.ToDateTime(entry.ClockIn);
        var outDt = entry.Day.ToDateTime(outTime);
        if (outDt < inDt) outDt = outDt.AddDays(1);

        entry.ClockOut = outTime;
        entry.MinutesWorked = (int)Math.Round((outDt - inDt).TotalMinutes);

        await dbContext.SaveChangesAsync();

        return new ClockInOutDto
        {
            Day = entry.Day,
            ClockIn = entry.ClockIn,
            ClockOut = entry.ClockOut,
            MinutesWorked = entry.MinutesWorked
        };
    }

    public async Task<IReadOnlyList<TodayClockInOut>> TodayClockInOutAsync(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day == today)
            .OrderBy(a => a.ClockIn)
            .Select(a => new { a.Day, a.ClockIn, a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var result = rows.Select(a =>
        {
            var minutes = a.MinutesWorked;

            if (minutes is not null || a.ClockOut is null)
                return new TodayClockInOut
                {
                    ClockIn = a.ClockIn,
                    ClockOut = a.ClockOut,
                    MinutesWorked = minutes
                };

            var start = a.Day.ToDateTime(a.ClockIn);
            var end = a.Day.ToDateTime(a.ClockOut.Value);
            if (end < start) end = end.AddDays(1);
            minutes = (int)Math.Round((end - start).TotalMinutes);

            return new TodayClockInOut
            {
                ClockIn = a.ClockIn,
                ClockOut = a.ClockOut,
                MinutesWorked = minutes
            };
        }).ToList();
        return result;
    }

    public async Task<double> TodayHoursWorked(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day == today)
            .Select(a => new { a.Day, a.ClockIn, a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var totalMinutes = 0;

        foreach (var a in rows)
        {
            if (a.ClockOut is not null)
            {
                totalMinutes += a.MinutesWorked!.Value;
            }
            else
            {
                var start = a.Day.ToDateTime(a.ClockIn);
                var end = DateTime.Now;

                var maxWorkMinutes = (int)(WorkEnd - a.ClockIn).TotalMinutes;
                if (maxWorkMinutes <= 0) maxWorkMinutes = 0;

                var actualMinutes = (int)Math.Round((end - start).TotalMinutes);
                var cappedMinutes = Math.Min(actualMinutes, maxWorkMinutes);

                totalMinutes += Math.Max(0, cappedMinutes);
            }
        }

        var hours = Math.Round(totalMinutes / 60.0, 2);

        return hours;
    }

    public async Task<double> HoursThisMonthWorked(int userId)
    {
        var (year, month, _) = DateOnly.FromDateTime(DateTime.Now);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day.Year == year && a.Day.Month == month)
            .Select(a => new { a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var totalMinutes = 0;

        foreach (var a in rows)
        {
            if (a.ClockOut is not null && a.MinutesWorked is not null)
            {
                totalMinutes += a.MinutesWorked.Value;
            }
        }

        var hours = Math.Round(totalMinutes / 60.0, 2);
        return hours;
    }

    public async Task<double> HoursThisWeekWorked(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);

        var daysFromMonday = (int)today.DayOfWeek - (int)DayOfWeek.Monday;
        if (daysFromMonday < 0) daysFromMonday += 7;
        var mondayOfThisWeek = today.AddDays(-daysFromMonday);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day >= mondayOfThisWeek && a.Day <= today)
            .Select(a => new { a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var totalMinutes = 0;

        foreach (var a in rows)
        {
            if (a.ClockOut is not null && a.MinutesWorked is not null)
            {
                totalMinutes += a.MinutesWorked.Value;
            }
        }

        var hours = Math.Round(totalMinutes / 60.0, 2);
        return hours;
    }

    public async Task<double> WeeklyHoursProgressPercentage(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);
        var firstDayOfMonth = new DateOnly(today.Year, today.Month, 1);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day >= firstDayOfMonth && a.Day <= today)
            .Select(a => new { a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var totalMinutes = 0;

        foreach (var a in rows)
        {
            if (a.ClockOut is not null && a.MinutesWorked is not null)
            {
                totalMinutes += a.MinutesWorked.Value;
            }
        }

        var hoursWorked = Math.Round(totalMinutes / 60.0, 2);
        const double goalHours = 40.0;
        var percentage = Math.Round((hoursWorked / goalHours) * 100, 1);

        return Math.Min(percentage, 100.0);
    }

    public async Task<List<double>> LastWeekHoursOverview(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);
        var aWeekBeforeToday = today.AddDays(-6);

        var rows = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day >= aWeekBeforeToday)
            .Select(a => new { a.Day, a.ClockOut, a.MinutesWorked })
            .ToListAsync();

        var dailyHours = rows
            .GroupBy(a => a.Day)
            .ToDictionary(g => g.Key, g =>
            {
                var totalMinutes = 0;
                foreach (var attendance in g)
                {
                    if (attendance.ClockOut is not null && attendance.MinutesWorked is not null)
                    {
                        totalMinutes += attendance.MinutesWorked.Value;
                    }
                }
                return Math.Round(totalMinutes / 60.0, 2);
            });

        var result = new List<double>();
        for (var date = aWeekBeforeToday; date <= today; date = date.AddDays(1))
        {
            var hoursWorked = dailyHours.GetValueOrDefault(date, 0.0);
            result.Add(hoursWorked);
        }

        return result;
    }

    public async Task<int> AttendanceThisWeek(int userId)
    {
        var today = DateOnly.FromDateTime(DateTime.Now);
        var aWeekFromToday = today.AddDays(-6);

        var distinctDays = await dbContext.Attendances
            .Where(a => a.UserId == userId && a.Day >= aWeekFromToday)
            .Select(a => a.Day)
            .Distinct()
            .CountAsync();

        return distinctDays;
    }
}

