// UGD.Inventory.API/Controllers/TransferController.cs
// Endpoints za transfer na sredstva i audit log

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Text.Json;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransferController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IRoleService _roleService;

    public TransferController(AppDbContext context, IRoleService roleService)
    {
        _context = context;
        _roleService = roleService;
    }

    // GET /api/transfer/asset/{assetId} - Istorija na transferi za sredstvo
    [HttpGet("asset/{assetId}")]
    public async Task<IActionResult> GetTransferHistory(int assetId)
    {
        // Proverka dali sredstvoto splosto postoi vo bazata
        var asset = await _context.Assets.FindAsync(assetId);
        if (asset == null)
            return NotFound(new { message = $"Sredstvo so ID {assetId} ne postoi." });

        // Vlechenje na site transferi so vklucheni informacii za vraboteni i lokacii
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

    // POST /api/transfer - Napravi transfer na sredstvo
    [HttpPost]
    public async Task<IActionResult> Transfer([FromBody] CreateTransferDto dto)
    {
        // Proverka na uloga - samo Admin i Staff smeat da vrshat transfer
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Staff")
            return Forbid();

        // Proverka na sredstvoto zaedno so negovata momentalna sostojba
        var asset = await _context.Assets
            .Include(a => a.Employee)
            .Include(a => a.Location)
            .FirstOrDefaultAsync(a => a.Id == dto.AssetId);

        if (asset == null)
            return NotFound(new { message = $"Sredstvo so ID {dto.AssetId} ne postoi." });

        // Validacija: Mora da se kaze kade ili kaj kogo odi sredstvoto
        if (dto.ToEmployeeId == null && dto.ToLocationId == null)
            return BadRequest(new { message = "Mora da se specificira nov vraboten ili nova lokacija." });

        // Prevzemanje na starite vrednosti za da se zachuvaat vo Audit Log-ot
        var oldEmployee = asset.Employee != null
            ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
            : "Magacin";
        var oldLocation = asset.Location != null
            ? $"{asset.Location.Building} - {asset.Location.Room}"
            : null;

        // Kreiranje na zapis za istorijat na transferi
        var transfer = new AssetTransfer
        {
            AssetId = dto.AssetId,
            TransferDate = DateTime.UtcNow,
            PerformedBy = User.FindFirst("preferred_username")?.Value
                ?? User.FindFirst("email")?.Value
                ?? "Unknown",
            Notes = dto.Notes,
            FromEmployeeId = asset.EmployeeId,
            FromLocationId = asset.LocationId,
            ToEmployeeId = dto.ToEmployeeId,
            ToLocationId = dto.ToLocationId ?? asset.LocationId,
        };

        _context.AssetTransfers.Add(transfer);

        // Ažuriranje na samoto sredstvo (Entity state update)
        if (dto.ToEmployeeId != null)
            asset.EmployeeId = dto.ToEmployeeId;

        if (dto.ToLocationId != null)
            asset.LocationId = dto.ToLocationId.Value;

        asset.UpdatedAt = DateTime.UtcNow;

        // Kreiranje na Audit Log zapis so JSON format za starata i novata vrednost
        var auditLog = new AuditLog
        {
            AssetId = asset.Id,
            Action = "Transfer",
            PerformedBy = transfer.PerformedBy,
            IpAddress = HttpContext.Connection.RemoteIpAddress?.ToString(),
            OldValue = JsonSerializer.Serialize(new
            {
                employeeId = asset.EmployeeId,
                employee = oldEmployee,
                location = oldLocation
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

        // Zacuvuvanje na site promeni vo edna transakcija
        await _context.SaveChangesAsync();

        return Ok(new { message = "Transferot e uspesen." });
    }

    // GET /api/transfer/audit/{assetId} - Audit trail za sredstvo
    [HttpGet("audit/{assetId}")]
    public async Task<IActionResult> GetAuditLog(int assetId)
    {
        // Samo Admin ima pravo da gleda detalen audit log (so IP adresi)
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin")
            return Forbid();

        var asset = await _context.Assets.FindAsync(assetId);
        if (asset == null)
            return NotFound(new { message = $"Sredstvo so ID {assetId} ne postoi." });

        // Vlechenje na sistemskiot log za sredstvoto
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