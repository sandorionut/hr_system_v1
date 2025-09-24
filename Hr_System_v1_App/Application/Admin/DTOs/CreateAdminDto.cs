namespace Application.Admin.DTOs;

public sealed class CreateAdminDto
{
    public string Email { get; set; } = null!;
    public string Password { get; set; } = null!;
}

