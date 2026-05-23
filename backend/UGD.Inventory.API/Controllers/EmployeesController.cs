// UGD.Inventory.API/Controllers/EmployeesController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _context;

    public EmployeesController(AppDbContext context)
    {
        _context = context;
    }

    // GET /api/employees
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var employees = await _context.Employees
            .Where(e => e.IsActive)
            .Select(e => new
            {
                e.Id,
                e.FirstName,
                e.LastName,
                fullName = $"{e.FirstName} {e.LastName}",
                e.Email,
                e.Department,
                role = e.Role.ToString(),
                e.Username,
            })
            .ToListAsync();

        return Ok(employees);
    }

    // GET /api/employees/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var employee = await _context.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        return Ok(new
        {
            employee.Id,
            employee.FirstName,
            employee.LastName,
            fullName = $"{employee.FirstName} {employee.LastName}",
            employee.Email,
            employee.Department,
            role = employee.Role.ToString(),
            employee.Username,
        });
    }

    // POST /api/employees — креирај нов вработен
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateEmployeeDto dto)
    {
        // Провери дали username веќе постои
        var exists = await _context.Employees
            .AnyAsync(e => e.Username == dto.Username);

        if (exists)
            return BadRequest(new { message = "Username веќе постои." });

        var employee = new Employee
        {
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            Email = dto.Email,
            Department = dto.Department,
            Username = dto.Username,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Role = Enum.Parse<UserRole>(dto.Role),
            IsActive = true,
            AzureAdObjectId = $"local-{dto.Username}",
        };

        _context.Employees.Add(employee);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById),
            new { id = employee.Id },
            new { employee.Id, employee.FirstName, employee.LastName });
    }

    // PUT /api/employees/{id} — ажурирај
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateEmployeeDto dto)
    {
        var employee = await _context.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        employee.FirstName = dto.FirstName;
        employee.LastName = dto.LastName;
        employee.Email = dto.Email;
        employee.Department = dto.Department;
        employee.Role = Enum.Parse<UserRole>(dto.Role);

        // Смени лозинка само ако е внесена
        if (!string.IsNullOrEmpty(dto.Password))
            employee.PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password);

        await _context.SaveChangesAsync();
        return NoContent();
    }

    // DELETE /api/employees/{id} — деактивирај (не бриши)
    [HttpDelete("{id}")]
    public async Task<IActionResult> Deactivate(int id)
    {
        var employee = await _context.Employees.FindAsync(id);
        if (employee == null) return NotFound();

        // Soft delete — само деактивирај
        employee.IsActive = false;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

public class CreateEmployeeDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Department { get; set; }
    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = "Employee";
}

public class UpdateEmployeeDto
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Department { get; set; }
    public string Role { get; set; } = "Employee";
    public string? Password { get; set; }
}