// UGD.Inventory.API/Controllers/AuthController.cs
// Endpoints за автентикација и информации за логираниот корисник

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IRoleService _roleService;
    private readonly IEmployeeSyncService _employeeSyncService;

    public AuthController(
        IRoleService roleService,
        IEmployeeSyncService employeeSyncService)
    {
        _roleService = roleService;
        _employeeSyncService = employeeSyncService;
    }

    /// <summary>
    /// Го враќа логираниот корисник со неговата улога.
    /// React го повикува овој endpoint при секое вчитување.
    /// </summary>
    [HttpGet("me")]
    [Authorize] // Бара валиден Azure AD токен
    public async Task<IActionResult> GetCurrentUser()
    {
        // Синхронизирај го корисникот со базата
        // (креирај го ако не постои, ажурирај ако постои)
        var employee = await _employeeSyncService.SyncEmployeeAsync(User);

        // Врати ги информациите кои React ги очекува
        return Ok(new
        {
            id = employee.Id,
            azureAdObjectId = employee.AzureAdObjectId,
            firstName = employee.FirstName,
            lastName = employee.LastName,
            email = employee.Email,
            department = employee.Department,
            role = employee.Role.ToString(),
            // Листа на улоги за ProtectedRoute компонентата
            roles = new[] { _roleService.GetUserRole(User) }
        });
    }

    /// <summary>
    /// Тест endpoint — провери дали RBAC работи правилно
    /// </summary>
    [HttpGet("admin-only")]
    [Authorize] // Ќе додадеме policy подолу
    public IActionResult AdminOnly()
    {
        var role = _roleService.GetUserRole(User);

        if (role != "Inventory-Admin")
            return Forbid(); // 403 Forbidden

        return Ok(new { message = "Само Admin може да го види ова!", role });
    }
}