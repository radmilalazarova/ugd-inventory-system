// UGD.Inventory.API/Controllers/CensusController.cs
// Endpoints za godishen popis

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.DTOs;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;
using UGD.Inventory.API.Services;
using Microsoft.AspNetCore.SignalR;
using UGD.Inventory.API.Hubs;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class CensusController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IRoleService _roleService;
    private readonly IHubContext<CensusHub> _hubContext;
    private readonly INotificationService _notificationService;

    public CensusController(
        AppDbContext context,
        IRoleService roleService,
        IHubContext<CensusHub> hubContext,
        INotificationService notificationService)
    {
        _context = context;
        _roleService = roleService;
        _hubContext = hubContext;
        _notificationService = notificationService;
    }

    // GET /api/census - Lista na site popisi
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var censuses = await _context.Censuses
            .Include(c => c.Items)
            .OrderByDescending(c => c.Year)
            .ToListAsync();

        var totalAssets = await _context.Assets.CountAsync();

        var result = censuses.Select(c => new CensusDto
        {
            Id = c.Id,
            Year = c.Year,
            Status = c.Status.ToString(),
            CreatedAt = c.CreatedAt,
            CompletedAt = c.CompletedAt,
            TotalAssets = totalAssets,
            ScannedAssets = c.Items.Count,
            FoundAssets = c.Items.Count(i => i.Status == CensusItemStatus.Found),
            MissingAssets = c.Items.Count(i => i.Status == CensusItemStatus.Missing),
            DamagedAssets = c.Items.Count(i => i.Status == CensusItemStatus.Damaged),
            ProgressPercent = totalAssets > 0
                ? Math.Round((double)c.Items.Count / totalAssets * 100, 1)
                : 0
        }).ToList();

        return Ok(result);
    }

    // GET /api/census/{id} - Eden popis po ID
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (census == null)
            return NotFound(new { message = $"Попис со ID {id} не постои." });

        var totalAssets = await _context.Assets.CountAsync();

        return Ok(new CensusDto
        {
            Id = census.Id,
            Year = census.Year,
            Status = census.Status.ToString(),
            CreatedAt = census.CreatedAt,
            CompletedAt = census.CompletedAt,
            TotalAssets = totalAssets,
            ScannedAssets = census.Items.Count,
            FoundAssets = census.Items.Count(i => i.Status == CensusItemStatus.Found),
            MissingAssets = census.Items.Count(i => i.Status == CensusItemStatus.Missing),
            DamagedAssets = census.Items.Count(i => i.Status == CensusItemStatus.Damaged),
            ProgressPercent = totalAssets > 0
                ? Math.Round((double)census.Items.Count / totalAssets * 100, 1)
                : 0
        });
    }

    // POST /api/census - Kreiraj nov popis (samo Admin)
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCensusDto dto)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin")
            return Forbid();

        // Proveri dali veke postoi aktiven popis
        var activeCensus = await _context.Censuses
            .AnyAsync(c => c.Status == CensusStatus.Active);

        if (activeCensus)
            return BadRequest(new { message = "Веќе постои активен попис. Завршете го претходниот пред да креирате нов." });

        // Proveri dali veke postoi popis za taa godina
        var existingYear = await _context.Censuses
            .AnyAsync(c => c.Year == dto.Year);

        if (existingYear)
            return BadRequest(new { message = $"Веќе постои попис за {dto.Year} година." });

        var census = new Census
        {
            Year = dto.Year,
            Status = CensusStatus.Active,
            CreatedAt = DateTime.UtcNow,
        };

        _context.Censuses.Add(census);
        await _context.SaveChangesAsync();

        foreach (var employeeId in dto.EmployeeIds)
        {
            _context.CensusEmployees.Add(new CensusEmployee
            {
                CensusId = census.Id,
                EmployeeId = employeeId,
                Role = "REFEREE"
            });
        }

        await _context.SaveChangesAsync();

        return Created($"/api/census/{census.Id}",
            new { message = "Пописот е креиран.", id = census.Id });
    }

    // PUT /api/census/{id}/complete - Zavrsete go popisot (samo Admin)
    [HttpPut("{id}/complete")]
    public async Task<IActionResult> Complete(int id)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin")
            return Forbid();

        var census = await _context.Censuses.FindAsync(id);
        if (census == null)
            return NotFound(new { message = $"Попис со ID {id} не постои." });

        if (census.Status == CensusStatus.Completed)
            return BadRequest(new { message = "Пописот е веке завршен." });

        census.Status = CensusStatus.Completed;
        census.CompletedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync();

        return Ok(new { message = "Пописот е завршен." });
    }

    // GET /api/census/{id}/items - Lista na skenirani sredstva za popis
    [HttpGet("{id}/items")]
    public async Task<IActionResult> GetItems(int id)
    {
        var census = await _context.Censuses.FindAsync(id);
        if (census == null)
            return NotFound(new { message = $"Попис со ID {id} не постои." });

        var items = await _context.CensusItems
            .Include(i => i.Asset)
            .Include(i => i.ScannedBy)
            .Where(i => i.CensusId == id)
            .OrderByDescending(i => i.ScannedAt)
            .Select(i => new CensusItemDto
            {
                Id = i.Id,
                Status = i.Status.ToString(),
                Comment = i.Comment,
                PhotoPath = i.PhotoPath,
                ScannedAt = i.ScannedAt,
                IsSynced = i.IsSynced,
                AssetName = i.Asset.Name,
                AssetInventoryNumber = i.Asset.InventoryNumber,
                ScannedByName = $"{i.ScannedBy.FirstName} {i.ScannedBy.LastName}",
            })
            .ToListAsync();

        return Ok(items);
    }

    // POST /api/census/scan - Skeniraj sredstvo pri popis
    [HttpPost("scan")]
    public async Task<IActionResult> Scan([FromBody] CreateCensusItemDto dto)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Commission" && role != "Inventory-Staff")
            return Forbid();

        // Proveri dali popisot postoi i e aktiven
        var census = await _context.Censuses.FindAsync(dto.CensusId);
        if (census == null)
            return NotFound(new { message = "Пописот не постои." });

        if (census.Status != CensusStatus.Active)
            return BadRequest(new { message = "Пописот не е активен." });

        // Proveri dali sredstvoto postoi
        var asset = await _context.Assets.FindAsync(dto.AssetId);
        if (asset == null)
            return NotFound(new { message = "Средството не постои." });

        // Proveri dali sredstvoto veke e skenirano vo ovoj popis
        var existing = await _context.CensusItems
            .FirstOrDefaultAsync(i => i.CensusId == dto.CensusId && i.AssetId == dto.AssetId);

        if (existing != null)
        {
            // Azuriraj go postoeçkiot zapis
            existing.Status = Enum.Parse<CensusItemStatus>(dto.Status);
            existing.Comment = dto.Comment;
            existing.PhotoPath = dto.PhotoPath;
            existing.ScannedAt = dto.ScannedAt;
            existing.IsSynced = true;
            existing.SyncedAt = DateTime.UtcNow;
        }
        else
        {
            // Kreiraj nov zapis
            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.AzureAdObjectId == _roleService.GetUserObjectId(User));

            if (employee == null)
                return BadRequest(new { message = "Korisnikot ne e najden vo bazata." });

            var item = new CensusItem
            {
                CensusId = dto.CensusId,
                AssetId = dto.AssetId,
                Status = Enum.Parse<CensusItemStatus>(dto.Status),
                Comment = dto.Comment,
                PhotoPath = dto.PhotoPath,
                ScannedAt = dto.ScannedAt,
                IsSynced = true,
                SyncedAt = DateTime.UtcNow,
                ScannedByEmployeeId = employee.Id,
            };

            _context.CensusItems.Add(item);
        }

        await _context.SaveChangesAsync();

        // Prati notifikacija do site clenovi na komisijata
        await _notificationService.SendToTopicAsync(
            "inventory-commission",
            "Пописот е завршен",
            $"Пописот за {census.Year} година е успешно завршен.",
            new Dictionary<string, string>
            {
        { "censusId", census.Id.ToString() },
        { "type", "census_completed" }
            }
        );

        // Isprati real-time update do site klienti koi go gledaat ovoj popis
        var totalAssets = await _context.Assets.CountAsync();
        var scannedAssets = await _context.CensusItems
            .CountAsync(i => i.CensusId == dto.CensusId);
        var foundAssets = await _context.CensusItems
            .CountAsync(i => i.CensusId == dto.CensusId && i.Status == CensusItemStatus.Found);
        var missingAssets = await _context.CensusItems
            .CountAsync(i => i.CensusId == dto.CensusId && i.Status == CensusItemStatus.Missing);
        var damagedAssets = await _context.CensusItems
            .CountAsync(i => i.CensusId == dto.CensusId && i.Status == CensusItemStatus.Damaged);
        var progressPercent = totalAssets > 0
            ? Math.Round((double)scannedAssets / totalAssets * 100, 1)
            : 0;

        await _hubContext.Clients.Group($"census-{dto.CensusId}")
    .SendAsync("CensusProgressUpdated", new
    {
        censusId = dto.CensusId,
        totalAssets,
        scannedAssets,
        foundAssets,
        missingAssets,
        damagedAssets,
        progressPercent
    });

        // Ako sredstvoto e osteteno - prati notifikacija do Admin
        if (dto.Status == "Damaged")
        {
            await _notificationService.SendToTopicAsync(
                "inventory-admin",
                "Оштетено средство при попис",
                $"Средството {asset.Name} е констатирано како оштетено при попис.",
                new Dictionary<string, string>
                {
            { "assetId", asset.Id.ToString() },
            { "censusId", dto.CensusId.ToString() },
            { "type", "asset_damaged" }
                }
            );
        }

        return Ok(new { message = "Средството е скреирано." });
    }

    // GET /api/census/{id}/missing - Sredstva koi ne se skenirani
    [HttpGet("{id}/missing")]
    public async Task<IActionResult> GetMissing(int id)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (census == null)
            return NotFound(new { message = $"Попис со ID {id} не постои." });

        // Zemaj gi ID-ata na skeniranite sredstva
        var scannedAssetIds = census.Items.Select(i => i.AssetId).ToHashSet();

        // Zemaj gi sredstvata koi NE se skenirani
        var missingAssets = await _context.Assets
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .Where(a => !scannedAssetIds.Contains(a.Id))
            .Select(a => new AssetDto
            {
                Id = a.Id,
                InventoryNumber = a.InventoryNumber,
                Name = a.Name,
                LocationName = $"{a.Location.Building} - {a.Location.Room}",
                EmployeeName = a.Employee != null
                    ? $"{a.Employee.FirstName} {a.Employee.LastName}"
                    : null,
                Status = a.Status.ToString(),
                CategoryName = a.Category.Name,
            })
            .ToListAsync();

        return Ok(missingAssets);
    }
}