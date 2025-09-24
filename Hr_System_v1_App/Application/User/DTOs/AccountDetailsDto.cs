namespace Application.User.DTOs;

public sealed class AccountDetailsDto
{
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string Email { get; set; } = null!;
}

