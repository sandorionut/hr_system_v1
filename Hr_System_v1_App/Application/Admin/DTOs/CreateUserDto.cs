namespace Application.Admin.DTOs;

public sealed class CreateUserDto
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
    public int RoleId { get; set; }
    public int DepartmentId { get; set; }
    public int PositionId { get; set; }
}

