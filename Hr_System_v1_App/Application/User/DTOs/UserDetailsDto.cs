namespace Application.User.DTOs;

public sealed class UserDetailsDto
{
    public int Id { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string Email { get; set; } = null!;
    public string Department { get; set; } = null!;
    public string Position { get; set; } = null!;
    public int RoleId { get; set; }
    public bool? IsActive { get; set; }
}

