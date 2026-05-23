// UGD.Inventory.API/Controllers/AuthController.cs
// Endpoints за login и преглед на тековниот корисник

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UGD.Inventory.API.Services;
using UGD.Inventory.Core.DTOs;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IJwtAuthService _authService;

    public AuthController(IJwtAuthService authService)
    {
        _authService = authService;
    }

    // POST /api/auth/login
    // Прима username + password, враќа JWT токен
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new { message = "Username и password се задолжителни." });
        }

        var result = await _authService.LoginAsync(request);

        if (result == null)
        {
            // 401 Unauthorized — погрешни credentials
            return Unauthorized(new { message = "Погрешно корисничко ime или лозинка." });
        }

        return Ok(result);
    }

    // GET /api/auth/me
    // Враќа информации за тековниот логиран корисник
    [HttpGet("me")]
    [Authorize]
    public async Task<IActionResult> GetCurrentUser()
    {
        var employee = await _authService.GetEmployeeFromTokenAsync(User);

        if (employee == null)
            return NotFound(new { message = "Корисникот не е пронајден." });

        return Ok(new
        {
            id = employee.Id,
            username = employee.Username,
            name = $"{employee.FirstName} {employee.LastName}",
            email = employee.Email,
            role = employee.Role.ToString(),
            // Frontend очекува "roles" листа
            roles = new[] { MapRole(employee.Role) },
            department = employee.Department,
        });
    }

    private static string MapRole(UGD.Inventory.Core.Entities.UserRole role) => role switch
    {
        UGD.Inventory.Core.Entities.UserRole.Administrator => "Inventory-Admin",
        UGD.Inventory.Core.Entities.UserRole.Referent => "Inventory-Staff",
        UGD.Inventory.Core.Entities.UserRole.Commission => "Inventory-Commission",
        UGD.Inventory.Core.Entities.UserRole.Manager => "Inventory-Manager",
        _ => "Inventory-Employee",
    };
}