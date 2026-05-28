// UGD.Inventory.API/Controllers/AssetsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AssetsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IQrCodeService _qrCodeService;
    private readonly IConfiguration _configuration;

    public AssetsController(
        AppDbContext context,
        IQrCodeService qrCodeService,
        IConfiguration configuration)
    {
        _context = context;
        _qrCodeService = qrCodeService;
        _configuration = configuration;
    }

    // Помошна функција — земи ја улогата од JWT токенот
    private string GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";
    }

    // Провери дали корисникот е Admin или Referent
    private bool IsAdminOrReferent()
    {
        var role = GetUserRole();
        return role == "Administrator" || role == "Referent";
    }

    // GET /api/assets
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        try
        {
            var assets = await _context.Assets
                .Include(a => a.Category)
                .Include(a => a.Location)
                .Include(a => a.Employee)
                .Select(a => new AssetDto
                {
                    Id = a.Id,
                    InventoryNumber = a.InventoryNumber,
                    Name = a.Name,
                    Description = a.Description,
                    QrCode = a.QrCode,
                    Status = a.Status.ToString(),
                    PurchaseDate = a.PurchaseDate,
                    PurchaseValue = a.PurchaseValue,
                    Supplier = a.Supplier,
                    DocumentPath = a.DocumentPath,
                    CreatedAt = a.CreatedAt,
                    CategoryName = a.Category != null ? a.Category.Name : "",
                    LocationName = $"{a.Location.Building} - {a.Location.Room}",
                    EmployeeName = a.Employee != null
                        ? $"{a.Employee.FirstName} {a.Employee.LastName}"
                        : null
                })
                .ToListAsync();

            return Ok(assets);
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = ex.Message });
        }
    }

    // GET /api/assets/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var asset = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        return Ok(new AssetDto
        {
            Id = asset.Id,
            InventoryNumber = asset.InventoryNumber,
            Name = asset.Name,
            Description = asset.Description,
            QrCode = asset.QrCode,
            Status = asset.Status.ToString(),
            PurchaseDate = asset.PurchaseDate,
            PurchaseValue = asset.PurchaseValue,
            Supplier = asset.Supplier,
            DocumentPath = asset.DocumentPath,
            CreatedAt = asset.CreatedAt,
            CategoryName = asset.Category.Name,
            LocationName = $"{asset.Location.Building} - {asset.Location.Room}",
            EmployeeName = asset.Employee != null
                ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                : null
        });
    }
    [HttpGet("qr/{qrCode}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetByQr(string qrCode)
    {
        var asset = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.QrCode == qrCode);

        if (asset == null)
            return NotFound(new { message = "Средството не постои." });

        return Ok(new AssetDto
        {
            Id = asset.Id,
            InventoryNumber = asset.InventoryNumber,
            Name = asset.Name,
            Description = asset.Description,
            QrCode = asset.QrCode,
            Status = asset.Status.ToString(),
            PurchaseDate = asset.PurchaseDate,
            PurchaseValue = asset.PurchaseValue,
            Supplier = asset.Supplier,
            DocumentPath = asset.DocumentPath,
            CreatedAt = asset.CreatedAt,
            CategoryName = asset.Category != null ? asset.Category.Name : "",
            LocationName = asset.Location != null
                ? $"{asset.Location.Building} - {asset.Location.Room}"
                : "",
            EmployeeName = asset.Employee != null
                ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                : null
        });
    }

    // GET /api/assets/{id}/qrcode
    [HttpGet("{id}/qrcode")]
    public async Task<IActionResult> GetQrCode(int id)
    {
        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = "Средството не постои." });

        var qrBase64 = _qrCodeService.GenerateQrCode(asset.QrCode);
        return Ok(new { qrCode = qrBase64 });
    }

    // POST /api/assets
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssetDto dto)
    {
        // Провери улога директно од JWT
        if (!IsAdminOrReferent())
            return Forbid();

        var inventoryNumber = string.IsNullOrWhiteSpace(dto.InventoryNumber)
            ? $"INV-{DateTime.UtcNow:ddMMyyyy}-{Guid.NewGuid().ToString()[..6].ToUpper()}"
            : dto.InventoryNumber;

        if (await _context.Assets.AnyAsync(a => a.InventoryNumber == inventoryNumber))
            return BadRequest(new { message = "Инвентарниот број веќе постои." });

        var asset = new Asset
        {
            InventoryNumber = inventoryNumber,
            Name = dto.Name,
            Description = dto.Description,
            Status = AssetStatus.New,
            PurchaseDate = dto.PurchaseDate,
            PurchaseValue = dto.PurchaseValue,
            Supplier = dto.Supplier,
            DocumentPath = dto.DocumentPath,
            CategoryId = dto.CategoryId,
            LocationId = dto.LocationId,
            EmployeeId = dto.EmployeeId,
            QrCode = Guid.NewGuid().ToString(),
            CreatedAt = DateTime.UtcNow,
        };

        _context.Assets.Add(asset);
        await _context.SaveChangesAsync();

        var baseUrl = _configuration["AppSettings:BaseUrl"] ?? "http://localhost:5173";
        var qrContent = _qrCodeService.GenerateAssetQrContent(asset.Id, baseUrl);
        asset.QrCode = qrContent;
        await _context.SaveChangesAsync();

        return Created($"/api/assets/{asset.Id}",
            new { message = "Средството е креирано.", id = asset.Id });
    }

    // PUT /api/assets/{id}
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAssetDto dto)
    {
        if (!IsAdminOrReferent())
            return Forbid();

        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        asset.Name = dto.Name;
        asset.Description = dto.Description;
        asset.PurchaseDate = dto.PurchaseDate;
        asset.PurchaseValue = dto.PurchaseValue;
        asset.Supplier = dto.Supplier;
        asset.DocumentPath = dto.DocumentPath;
        asset.CategoryId = dto.CategoryId;
        asset.LocationId = dto.LocationId;
        asset.EmployeeId = dto.EmployeeId;
        asset.Status = Enum.Parse<AssetStatus>(dto.Status);
        asset.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();
        return Ok(new { message = "Средството е ажурирано." });
    }

    // DELETE /api/assets/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        if (GetUserRole() != "Administrator")
            return Forbid();

        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        _context.Assets.Remove(asset);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Средството е избришано." });
    }
}