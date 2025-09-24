using System.ComponentModel.DataAnnotations;

namespace Domain.Entities;

public class User
{
    public int Id { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    [Required, EmailAddress] public string Email { get; set; } = null!;
    [Required] public string Password { get; set; } = null!;
    public DateOnly? HireDate { get; set; }
    public bool? IsActive { get; set; }

    public int RoleId { get; set; }
    public Role Role { get; set; } = null!;

    public int? DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public int? PositionId { get; set; }
    public Position Position { get; set; } = null!;
}

