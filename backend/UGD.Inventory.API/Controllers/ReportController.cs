// UGD.Inventory.API/Controllers/ReportController.cs
// Endpoints za generiranje na PDF i Excel izvestai

using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportController : ControllerBase
{
    private readonly IReportService _reportService;
    private readonly IRoleService _roleService;

    public ReportController(IReportService reportService, IRoleService roleService)
    {
        _reportService = reportService;
        _roleService = roleService;
    }

    // GET /api/report/assets/pdf - Prezemи PDF lista na sredstva
    [HttpGet("assets/pdf")]
    public async Task<IActionResult> GetAssetsPdf()
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Staff" && role != "Inventory-Manager")
            return Forbid();

        var pdf = await _reportService.GenerateAssetsPdfAsync();
        return File(pdf, "application/pdf", $"inventar-{DateTime.Now:ddMMyyyy}.pdf");
    }

    // GET /api/report/assets/excel - Prezemи Excel lista na sredstva
    [HttpGet("assets/excel")]
    public async Task<IActionResult> GetAssetsExcel()
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Staff" && role != "Inventory-Manager")
            return Forbid();

        var excel = await _reportService.GenerateAssetsExcelAsync();
        return File(excel,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"inventar-{DateTime.Now:ddMMyyyy}.xlsx");
    }

    // GET /api/report/census/{id}/pdf - Prezemи PDF izvestaj za popis
    [HttpGet("census/{id}/pdf")]
    public async Task<IActionResult> GetCensusPdf(int id)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Manager")
            return Forbid();

        try
        {
            var pdf = await _reportService.GenerateCensusPdfAsync(id);
            return File(pdf, "application/pdf", $"popis-{id}-{DateTime.Now:ddMMyyyy}.pdf");
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }

    // GET /api/report/census/{id}/excel - Prezemи Excel izvestaj za popis
    [HttpGet("census/{id}/excel")]
    public async Task<IActionResult> GetCensusExcel(int id)
    {
        var role = _roleService.GetUserRole(User);
        if (role != "Inventory-Admin" && role != "Inventory-Manager")
            return Forbid();

        try
        {
            var excel = await _reportService.GenerateCensusExcelAsync(id);
            return File(excel,
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                $"popis-{id}-{DateTime.Now:ddMMyyyy}.xlsx");
        }
        catch (Exception ex)
        {
            return NotFound(new { message = ex.Message });
        }
    }
}