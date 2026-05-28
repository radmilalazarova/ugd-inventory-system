// UGD.Inventory.API/Controllers/ReportController.cs
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ReportController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportController(IReportService reportService)
    {
        _reportService = reportService;
    }

    private string GetUserRole() =>
        User.FindFirst(ClaimTypes.Role)?.Value ?? "Employee";

    // GET /api/report/assets/pdf
    [HttpGet("assets/pdf")]
    public async Task<IActionResult> GetAssetsPdf()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Referent" && role != "Manager")
            return Forbid();

        var pdf = await _reportService.GenerateAssetsPdfAsync();
        return File(pdf, "application/pdf", $"inventar-{DateTime.Now:ddMMyyyy}.pdf");
    }

    // GET /api/report/assets/excel
    [HttpGet("assets/excel")]
    public async Task<IActionResult> GetAssetsExcel()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Referent" && role != "Manager")
            return Forbid();

        var excel = await _reportService.GenerateAssetsExcelAsync();
        return File(excel,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"inventar-{DateTime.Now:ddMMyyyy}.xlsx");
    }

    // GET /api/report/census/{id}/pdf
    [HttpGet("census/{id}/pdf")]
    public async Task<IActionResult> GetCensusPdf(int id)
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Manager")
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

    // GET /api/report/census/{id}/excel
    [HttpGet("census/{id}/excel")]
    public async Task<IActionResult> GetCensusExcel(int id)
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Manager")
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

    // GET /api/report/warehouse/pdf  ← НОВ: Средства во магацин
    [HttpGet("warehouse/pdf")]
    public async Task<IActionResult> GetWarehousePdf()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Referent" && role != "Manager")
            return Forbid();

        var pdf = await _reportService.GenerateWarehousePdfAsync();
        return File(pdf, "application/pdf", $"magacin-{DateTime.Now:ddMMyyyy}.pdf");
    }

    // GET /api/report/warehouse/excel  ← НОВ: Средства во магацин
    [HttpGet("warehouse/excel")]
    public async Task<IActionResult> GetWarehouseExcel()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Referent" && role != "Manager")
            return Forbid();

        var excel = await _reportService.GenerateWarehouseExcelAsync();
        return File(excel,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"magacin-{DateTime.Now:ddMMyyyy}.xlsx");
    }

    // GET /api/report/writeoff/pdf  ← НОВ: Отпишани средства
    [HttpGet("writeoff/pdf")]
    public async Task<IActionResult> GetWriteOffPdf()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Manager")
            return Forbid();

        var pdf = await _reportService.GenerateWriteOffPdfAsync();
        return File(pdf, "application/pdf", $"otpis-{DateTime.Now:ddMMyyyy}.pdf");
    }

    // GET /api/report/writeoff/excel  ← НОВ: Отпишани средства
    [HttpGet("writeoff/excel")]
    public async Task<IActionResult> GetWriteOffExcel()
    {
        var role = GetUserRole();
        if (role != "Administrator" && role != "Manager")
            return Forbid();

        var excel = await _reportService.GenerateWriteOffExcelAsync();
        return File(excel,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"otpis-{DateTime.Now:ddMMyyyy}.xlsx");
    }
}