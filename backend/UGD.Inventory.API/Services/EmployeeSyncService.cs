// UGD.Inventory.API/Services/EmployeeSyncService.cs
// При секое логирање го синхронизира корисникот со нашата база
// Ако корисникот прв пат се логира — се креира Employee запис
// Ако веќе постои — се ажурира неговата улога и информации

using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.API.Services;

public interface IEmployeeSyncService
{
    Task<Employee> SyncEmployeeAsync(ClaimsPrincipal user);
}

public class EmployeeSyncService : IEmployeeSyncService
{
    private readonly AppDbContext _context;
    private readonly IRoleService _roleService;

    public EmployeeSyncService(AppDbContext context, IRoleService roleService)
    {
        _context = context;
        _roleService = roleService;
    }

    public async Task<Employee> SyncEmployeeAsync(ClaimsPrincipal user)
    {
        // Земи го Azure AD Object ID — уникатен идентификатор
        var objectId = _roleService.GetUserObjectId(user);

        // Земи ги основните информации од JWT токенот
        var email = user.FindFirst("preferred_username")?.Value
            ?? user.FindFirst("email")?.Value
            ?? string.Empty;

        var name = user.FindFirst("name")?.Value ?? string.Empty;

        // Раздели го целото име на прво и последно
        var nameParts = name.Split(' ', 2);
        var firstName = nameParts.Length > 0 ? nameParts[0] : string.Empty;
        var lastName = nameParts.Length > 1 ? nameParts[1] : string.Empty;

        var department = user.FindFirst("department")?.Value;

        // Одреди ја улогата преку RoleService
        var roleString = _roleService.GetUserRole(user);

        // Конвертирај string улога во UserRole enum
        var role = roleString switch
        {
            "Inventory-Admin" => UserRole.Administrator,
            "Inventory-Staff" => UserRole.Referent,
            "Inventory-Commission" => UserRole.Commission,
            "Inventory-Manager" => UserRole.Manager,
            _ => UserRole.Employee
        };

        // Провери дали Employee веќе постои во базата
        var employee = await _context.Employees
            .FirstOrDefaultAsync(e => e.AzureAdObjectId == objectId);

        if (employee == null)
        {
            // Прво логирање — креирај нов Employee запис
            employee = new Employee
            {
                AzureAdObjectId = objectId,
                FirstName = firstName,
                LastName = lastName,
                Email = email,
                Department = department,
                Role = role
            };
            _context.Employees.Add(employee);
        }
        else
        {
            // Веќе постои — ажурирај ги информациите
            // (улогата може да се смени во Azure AD)
            employee.FirstName = firstName;
            employee.LastName = lastName;
            employee.Email = email;
            employee.Department = department;
            employee.Role = role; // Важно: улогата секогаш доаѓа од Azure AD
        }

        await _context.SaveChangesAsync();
        return employee;
    }
}