// UGD.Inventory.API/Controllers/TransferController.cs
// Endpoints за трансфер на средства и audit log

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;
using System.Text.Json;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransferController : ControllerBase
{
    private readonly AppDbContext _context;

    public TransferController(AppDbContext context)
    {
        _context = context;
    }

    // Помошна функција — иста логика како AssetsController
    private string GetUserRole()
    {
        return User.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";
    }

    private bool IsAdminOrReferent()
    {
        var role = GetUserRole();
        // Улогите мора да се совпаѓаат со UserRole enum-от
        return role == "Administrator" || role == "Referent";
    }

    // GET /api/transfer/asset/{assetId} — историја на трансфери за средство
    [HttpGet("asset/{assetId}")]
    public async Task<IActionResult> GetTransferHistory(int assetId)
    {
        var asset = await _context.Assets.FindAsync(assetId);
        if (asset == null)
            return NotFound(new { message = $"Средство со ID {assetId} не постои." });

        var transfers = await _context.AssetTransfers
            .Include(t => t.Asset)
            .Include(t => t.FromEmployee)
            .Include(t => t.ToEmployee)
            .Include(t => t.FromLocation)
            .Include(t => t.ToLocation)
            .Where(t => t.AssetId == assetId)
            .OrderByDescending(t => t.TransferDate)
            .Select(t => new TransferDto
            {
                Id = t.Id,
                TransferDate = t.TransferDate,
                PerformedBy = t.PerformedBy,
                Notes = t.Notes,
                AssetName = t.Asset.Name,
                AssetInventoryNumber = t.Asset.InventoryNumber,
                FromEmployeeName = t.FromEmployee != null
                    ? $"{t.FromEmployee.FirstName} {t.FromEmployee.LastName}"
                    : null,
                ToEmployeeName = t.ToEmployee != null
                    ? $"{t.ToEmployee.FirstName} {t.ToEmployee.LastName}"
                    : null,
                FromLocationName = t.FromLocation != null
                    ? $"{t.FromLocation.Building} - {t.FromLocation.Room}"
                    : null,
                ToLocationName = t.ToLocation != null
                    ? $"{t.ToLocation.Building} - {t.ToLocation.Room}"
                    : null,
            })
            .ToListAsync();

        return Ok(transfers);
    }

    // POST /api/transfer — направи трансфер на средство
    [HttpPost]
    public async Task<IActionResult> Transfer([FromBody] CreateTransferDto dto)
    {
        if (!IsAdminOrReferent())
            return Forbid();

        // Вчитај ги тековните вредности ПРЕД да правиш промени
        var asset = await _context.Assets
            .Include(a => a.Employee)
            .Include(a => a.Location)
            .FirstOrDefaultAsync(a => a.Id == dto.AssetId);

        if (asset == null)
            return NotFound(new { message = $"Средство со ID {dto.AssetId} не постои." });

        if (dto.ToEmployeeId == null && dto.ToLocationId == null)
            return BadRequest(new { message = "Мора да се специфицира нов вработен или нова локација." });

        // ✅ ПОПРАВКА 1: Зачувај ги СТАРИТЕ вредности ПРЕД да го менуваш ентитетот
        var oldEmployeeId = asset.EmployeeId;
        var oldLocationId = asset.LocationId;
        var oldEmployeeName = asset.Employee != null
            ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
            : "Магацин";
        var oldLocationName = asset.Location != null
            ? $"{asset.Location.Building} - {asset.Location.Room}"
            : null;

        // Запис за историјат на трансфери
        var performedBy = User.FindFirst("preferred_username")?.Value
            ?? User.FindFirst(ClaimTypes.Email)?.Value
            ?? User.FindFirst(ClaimTypes.Name)?.Value
            ?? "Unknown";

        var transfer = new AssetTransfer
        {
            AssetId = dto.AssetId,
            TransferDate = DateTime.UtcNow,
            PerformedBy = performedBy,
            Notes = dto.Notes,
            FromEmployeeId = oldEmployeeId,   // ← старата вредност
            FromLocationId = oldLocationId,    // ← старата вредност
            ToEmployeeId = dto.ToEmployeeId,
            ToLocationId = dto.ToLocationId ?? oldLocationId,
        };

        _context.AssetTransfers.Add(transfer);

        // Ажурирај го средството
        if (dto.ToEmployeeId != null)
            asset.EmployeeId = dto.ToEmployeeId;

        if (dto.ToLocationId != null)
            asset.LocationId = dto.ToLocationId.Value;

        asset.UpdatedAt = DateTime.UtcNow;

        // ✅ ПОПРАВКА 1: OldValue го користи зачуваниот snapshot, не asset.EmployeeId
        var auditLog = new AuditLog
        {
            AssetId = asset.Id,
            Action = "Transfer",
            PerformedBy = performedBy,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
            OldValue = JsonSerializer.Serialize(new
            {
                employeeId = oldEmployeeId,
                employee = oldEmployeeName,
                location = oldLocationName
            }),
            NewValue = JsonSerializer.Serialize(new
            {
                toEmployeeId = dto.ToEmployeeId,
                toLocationId = dto.ToLocationId,
                notes = dto.Notes
            }),
            Timestamp = DateTime.UtcNow
        };

        _context.AuditLogs.Add(auditLog);
        await _context.SaveChangesAsync();

        return Ok(new { message = "Трансферот е успешен." });
    }

    // GET /api/transfer/audit/{assetId} — audit trail за средство (само Admin)
    [HttpGet("audit/{assetId}")]
    public async Task<IActionResult> GetAuditLog(int assetId)
    {
        // ✅ ПОПРАВКА 2: Улогата е "Administrator", не "Inventory-Admin"
        if (GetUserRole() != "Administrator")
            return Forbid();

        var asset = await _context.Assets.FindAsync(assetId);
        if (asset == null)
            return NotFound(new { message = $"Средство со ID {assetId} не постои." });

        var logs = await _context.AuditLogs
            .Include(l => l.Asset)
            .Where(l => l.AssetId == assetId)
            .OrderByDescending(l => l.Timestamp)
            .Select(l => new AuditLogDto
            {
                Id = l.Id,
                Action = l.Action,
                PerformedBy = l.PerformedBy,
                IpAddress = l.IpAddress,
                OldValue = l.OldValue,
                NewValue = l.NewValue,
                Timestamp = l.Timestamp,
                AssetName = l.Asset.Name,
                AssetInventoryNumber = l.Asset.InventoryNumber
            })
            .ToListAsync();

        return Ok(logs);
    }
}