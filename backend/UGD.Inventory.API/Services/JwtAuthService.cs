// UGD.Inventory.API/Services/JwtAuthService.cs
// Сервис за генерирање и валидација на JWT токени
// JWT = JSON Web Token — шифриран токен кој докажува кој си

using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.API.Services;

public interface IJwtAuthService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
    Task<Employee?> GetEmployeeFromTokenAsync(ClaimsPrincipal user);
}

public class JwtAuthService : IJwtAuthService
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;

    public JwtAuthService(AppDbContext context, IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }

    public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto request)
    {
        // Чекор 1: Најди го корисникот по username
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e =>
                e.Username == request.Username && e.IsActive);

        // Чекор 2: Ако не постои — врати null (401)
        if (employee == null) return null;

        // Чекор 3: Провери ја лозинката со BCrypt
        // BCrypt.Verify ја споредува лозинката со hash-от
        var passwordValid = BCrypt.Net.BCrypt.Verify(
            request.Password,
            employee.PasswordHash);

        if (!passwordValid) return null;

        // Чекор 4: Генерирај JWT токен
        var token = GenerateJwtToken(employee);
        var expiryHours = _configuration.GetValue<int>("Jwt:ExpiryHours", 8);

        return new LoginResponseDto
        {
            Token = token,
            Username = employee.Username,
            FullName = $"{employee.FirstName} {employee.LastName}",
            Email = employee.Email,
            Role = employee.Role.ToString(),
            Department = employee.Department,
            ExpiresAt = DateTime.UtcNow.AddHours(expiryHours),
        };
    }

    private string GenerateJwtToken(Employee employee)
    {
        // Claims = информации вградени во токенот
        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, employee.Id.ToString()),
            new Claim(ClaimTypes.Name, employee.Username),
            new Claim(ClaimTypes.GivenName, $"{employee.FirstName} {employee.LastName}"),
            new Claim(ClaimTypes.Email, employee.Email),
            // Улогата — React ја чита за RBAC
            new Claim(ClaimTypes.Role, employee.Role.ToString()),
            // Mapping на .NET улоги кон frontend улоги
            new Claim("app_role", MapRole(employee.Role)),
        };

        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));

        var credentials = new SigningCredentials(
            key, SecurityAlgorithms.HmacSha256);

        var expiryHours = _configuration.GetValue<int>("Jwt:ExpiryHours", 8);

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(expiryHours),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    // Мапирање на .NET улоги кон frontend улоги
    // Frontend очекува "Inventory-Admin" формат
    private static string MapRole(UserRole role) => role switch
    {
        UserRole.Administrator => "Inventory-Admin",
        UserRole.Referent => "Inventory-Staff",
        UserRole.Commission => "Inventory-Commission",
        UserRole.Manager => "Inventory-Manager",
        _ => "Inventory-Employee",
    };

    public async Task<Employee?> GetEmployeeFromTokenAsync(ClaimsPrincipal user)
    {
        var idClaim = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (!int.TryParse(idClaim, out var id)) return null;
        return await _context.Employees.FindAsync(id);
    }
}