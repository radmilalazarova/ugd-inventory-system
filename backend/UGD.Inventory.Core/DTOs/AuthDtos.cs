// UGD.Inventory.Core/DTOs/AuthDtos.cs
// DTOs за автентикација — Login барање и одговор

namespace UGD.Inventory.Core.DTOs;

// Што корисникот го праќа при логирање
public class LoginRequestDto
{
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

// Што серверот го враќа по успешен login
public class LoginResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public string? Department { get; set; }
    public DateTime ExpiresAt { get; set; }
}