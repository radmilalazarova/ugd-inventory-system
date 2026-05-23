// UGD.Inventory.API/Controllers/LocationsController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class LocationsController : ControllerBase
{
    private readonly AppDbContext _context;

    public LocationsController(AppDbContext context)
    {
        _context = context;
    }

    // GET /api/locations — сите локации
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var locations = await _context.Locations
            .Select(l => new
            {
                l.Id,
                l.Building,
                l.Floor,
                l.Room,
                type = l.Type.ToString(),
            })
            .ToListAsync();

        return Ok(locations);
    }

    // GET /api/locations/{id}
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var location = await _context.Locations.FindAsync(id);
        if (location == null) return NotFound();

        return Ok(new
        {
            location.Id,
            location.Building,
            location.Floor,
            location.Room,
            type = location.Type.ToString(),
        });
    }

    // POST /api/locations
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateLocationDto dto)
    {
        var location = new Location
        {
            Building = dto.Building,
            Floor = dto.Floor,
            Room = dto.Room,
        };

        _context.Locations.Add(location);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetById),
            new { id = location.Id },
            new { location.Id, location.Building, location.Floor, location.Room });
    }

    // DELETE /api/locations/{id}
    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var location = await _context.Locations.FindAsync(id);
        if (location == null) return NotFound();

        _context.Locations.Remove(location);
        await _context.SaveChangesAsync();
        return NoContent();
    }
}

// DTO за креирање локација
public class CreateLocationDto
{
    public string Building { get; set; } = string.Empty;
    public string Floor { get; set; } = string.Empty;
    public string Room { get; set; } = string.Empty;
}