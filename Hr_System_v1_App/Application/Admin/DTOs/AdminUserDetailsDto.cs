namespace Application.Admin.DTOs;

public sealed class AdminUserDetailsDto
{
    public int Id { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string Email { get; set; } = null!;
    public string Department { get; set; } = null!;
    public string Position { get; set; } = null!;
    public string Role { get; set; } = null!;
    public bool IsActive { get; set; }
}

