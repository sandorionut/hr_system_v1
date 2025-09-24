namespace Application.User.DTOs;

public sealed class ChangePasswordDto
{
    public string NewPassword { get; set; } = null!;
    public string ConfirmPassword { get; set; } = null!;
}

