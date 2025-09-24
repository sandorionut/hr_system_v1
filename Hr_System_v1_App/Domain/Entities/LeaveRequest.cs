using System.ComponentModel.DataAnnotations;
using Domain.Enums;

namespace Domain.Entities;

public class LeaveRequest
{
    public int Id { get; set; }

    public int UserId { get; set; }
    public User User { get; set; } = null!;

    public DateOnly StartDay { get; set; }
    public DateOnly EndDay { get; set; }

    [MaxLength(50)] public string? Reason { get; set; }

    public DateOnly DateOfRequest { get; set; }
    public LeaveStatus Status { get; set; }
}

