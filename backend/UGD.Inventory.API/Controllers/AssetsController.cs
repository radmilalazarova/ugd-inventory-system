// UGD.Inventory.API/Controllers/AssetsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize] // Zastita na celiot kontroler - mora najava
public class AssetsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IQrCodeService _qrCodeService;
    private readonly IRoleService _roleService;
    private readonly IConfiguration _configuration;

    public AssetsController(
        AppDbContext context,
        IQrCodeService qrCodeService,
        IRoleService roleService,
        IConfiguration configuration)
    {
        _context = context;
        _qrCodeService = qrCodeService;
        _roleService = roleService;
        _configuration = configuration;
    }

    // Prevzemanje na site sredstva so vklucheni relacii
    [HttpGet]
    public async Task<IActionResult> GetAll()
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
                CategoryName = a.Category.Name,
                LocationName = $"{a.Location.Building} - {a.Location.Room}",
                EmployeeName = a.Employee != null
                    ? $"{a.Employee.FirstName} {a.Employee.LastName}"
                    : null
            })
            .ToListAsync();

        return Ok(assets);
    }

    // Kreiranje na sredstvo so avtomatsko generiranje na INV broj i QR
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAssetDto dto)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Staff")
            return Forbid(); // Samo ovlasteni lica mozat da dodavaat

        // Generiranje na unikaten inventaren broj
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
            QrCode = Guid.NewGuid().ToString(), // Privremena vrednost
            CreatedAt = DateTime.UtcNow,
        };

        _context.Assets.Add(asset);
        await _context.SaveChangesAsync();

        // Generiranje na QR kod baziran na dobienoto ID od bazata
        var baseUrl = _configuration["AppSettings:BaseUrl"] ?? "http://localhost:5173";
        var qrContent = _qrCodeService.GenerateAssetQrContent(asset.Id, baseUrl);
        asset.QrCode = qrContent;
        await _context.SaveChangesAsync();

        return Created($"/api/assets/{asset.Id}",
    new { message = "Средството е креирано.", id = asset.Id });
    }

    // Vrakanje na QR kodot kako slika (Base64) za React
    [HttpGet("{id}/qrcode")]
    public async Task<IActionResult> GetQrCode(int id)
    {
        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = "Средството не постои." });

        var qrBase64 = _qrCodeService.GenerateQrCode(asset.QrCode);
        return Ok(new { qrCode = qrBase64 });
    }
    // GET /api/assets/{id} - Detali za konkretno sredstvo
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        // Eager loading на поврзаните табели за да ги земеме имињата на категорија, локација и вработен
        var asset = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        // Мапирање на ентитетот во DTO за React фронтендот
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

    // PUT /api/assets/{id} - Ажурирање на постоечко средство
    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAssetDto dto)
    {
        // Проверка на овластување
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Staff")
            return Forbid();

        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        // Пребришување на старите вредности со новите од DTO-то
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

    // DELETE /api/assets/{id} - Бришење на средство (Само за Админ)
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        // Само главниот администратор смее физички да го избрише записот
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin")
            return Forbid();

        var asset = await _context.Assets.FindAsync(id);
        if (asset == null)
            return NotFound(new { message = $"Средството со ID {id} не постои." });

        _context.Assets.Remove(asset);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Средството е избришано." });
    }
}