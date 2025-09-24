using System.ComponentModel.DataAnnotations;

namespace Domain.Entities;

public class Position
{
    public int Id { get; set; }
    [Required, MaxLength(50)] public string Name { get; set; } = null!;

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;
}

