// UGD.Inventory.API/Services/ReportService.cs
// Servis za generiranje na PDF i Excel izvestai

using ClosedXML.Excel;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace UGD.Inventory.API.Services;

public interface IReportService
{
    Task<byte[]> GenerateAssetsPdfAsync();
    Task<byte[]> GenerateAssetsExcelAsync();
    Task<byte[]> GenerateCensusPdfAsync(int censusId);
    Task<byte[]> GenerateCensusExcelAsync(int censusId);
}

public class ReportService : IReportService
{
    private readonly AppDbContext _context;

    public ReportService(AppDbContext context)
    {
        _context = context;
        // QuestPDF licenca za Community (besplatna)
        QuestPDF.Settings.License = LicenseType.Community;
    }

    // ─── PDF - Lista na sredstva ─────────────────────────────────
    public async Task<byte[]> GenerateAssetsPdfAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                page.Header().Column(col =>
                {
                    col.Item().Text("Univerzitet Goce Delcev - Stip")
                        .FontSize(14).Bold().AlignCenter();
                    col.Item().Text("Inventarna Lista na Sredstva")
                        .FontSize(11).AlignCenter();
                    col.Item().Text($"Datum: {DateTime.Now:dd.MM.yyyy}")
                        .FontSize(9).AlignCenter();
                    col.Item().PaddingVertical(5).LineHorizontal(1);
                });

                page.Content().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(2); // Inv. Broj
                        columns.RelativeColumn(3); // Ime
                        columns.RelativeColumn(2); // Kategorija
                        columns.RelativeColumn(2); // Lokacija
                        columns.RelativeColumn(2); // Vraboten
                        columns.RelativeColumn(1); // Status
                    });

                    // Header
                    table.Header(header =>
                    {
                        foreach (var title in new[] { "Inv. Broj", "Ime", "Kategorija", "Lokacija", "Vraboten", "Status" })
                        {
                            header.Cell().Background("#1e3a5f").Padding(5)
                                .Text(title).FontColor("#ffffff").Bold();
                        }
                    });

                    // Podatoci
                    var isEven = false;
                    foreach (var asset in assets)
                    {
                        var bg = isEven ? "#f8fafc" : "#ffffff";
                        isEven = !isEven;

                        table.Cell().Background(bg).Padding(5).Text(asset.InventoryNumber);
                        table.Cell().Background(bg).Padding(5).Text(asset.Name);
                        table.Cell().Background(bg).Padding(5).Text(asset.Category?.Name ?? "-");
                        table.Cell().Background(bg).Padding(5).Text($"{asset.Location?.Building} - {asset.Location?.Room}");
                        table.Cell().Background(bg).Padding(5).Text(
                            asset.Employee != null ? $"{asset.Employee.FirstName} {asset.Employee.LastName}" : "Magacin");
                        table.Cell().Background(bg).Padding(5).Text(asset.Status.ToString());
                    }
                });

                page.Footer().AlignCenter()
                    .Text(x =>
                    {
                        x.Span("Strana ");
                        x.CurrentPageNumber();
                        x.Span(" od ");
                        x.TotalPages();
                    });
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel - Lista na sredstva ───────────────────────────────
    public async Task<byte[]> GenerateAssetsExcelAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Sredstva");

        // Naslov
        ws.Cell(1, 1).Value = "Univerzitet Goce Delcev - Stip";
        ws.Range(1, 1, 1, 7).Merge().Style
            .Font.SetBold(true)
            .Font.SetFontSize(14)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(2, 1).Value = "Inventarna Lista na Sredstva";
        ws.Range(2, 1, 2, 7).Merge().Style
            .Font.SetFontSize(11)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(3, 1).Value = $"Datum: {DateTime.Now:dd.MM.yyyy}";
        ws.Range(3, 1, 3, 7).Merge().Style
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        // Header
        var headers = new[] { "Inv. Broj", "Ime", "Opis", "Kategorija", "Lokacija", "Vraboten", "Status" };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(5, i + 1);
            cell.Value = headers[i];
            cell.Style
                .Font.SetBold(true)
                .Font.SetFontColor(XLColor.White)
                .Fill.SetBackgroundColor(XLColor.FromHtml("#1e3a5f"))
                .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        }

        // Podatoci
        int row = 6;
        foreach (var asset in assets)
        {
            ws.Cell(row, 1).Value = asset.InventoryNumber;
            ws.Cell(row, 2).Value = asset.Name;
            ws.Cell(row, 3).Value = asset.Description ?? "-";
            ws.Cell(row, 4).Value = asset.Category?.Name ?? "-";
            ws.Cell(row, 5).Value = $"{asset.Location?.Building} - {asset.Location?.Room}";
            ws.Cell(row, 6).Value = asset.Employee != null
                ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                : "Magacin";
            ws.Cell(row, 7).Value = asset.Status.ToString();

            // Naizmеnicni boi
            if (row % 2 == 0)
                ws.Range(row, 1, row, 7).Style.Fill.SetBackgroundColor(XLColor.FromHtml("#f8fafc"));

            row++;
        }

        // Avtomatska shirina na kolonite
        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // ─── PDF - Izvestaj za popis ─────────────────────────────────
    public async Task<byte[]> GenerateCensusPdfAsync(int censusId)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
                .ThenInclude(i => i.Asset)
            .Include(c => c.Items)
                .ThenInclude(i => i.ScannedBy)
            .FirstOrDefaultAsync(c => c.Id == censusId);

        if (census == null) throw new Exception($"Popis so ID {censusId} ne postoi.");

        var totalAssets = await _context.Assets.CountAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                page.Header().Column(col =>
                {
                    col.Item().Text("Univerzitet Goce Delcev - Stip")
                        .FontSize(14).Bold().AlignCenter();
                    col.Item().Text($"Izvestaj za Popis {census.Year}")
                        .FontSize(11).AlignCenter();
                    col.Item().Text($"Status: {census.Status} | Datum: {DateTime.Now:dd.MM.yyyy}")
                        .FontSize(9).AlignCenter();
                    col.Item().PaddingVertical(5).LineHorizontal(1);
                });

                page.Content().Column(col =>
                {
                    // Statistiki
                    col.Item().PaddingVertical(10).Row(row =>
                    {
                        foreach (var (label, value, color) in new[]
                        {
                            ("Vkupno", totalAssets.ToString(), "#1e40af"),
                            ("Skenirani", census.Items.Count.ToString(), "#166534"),
                            ("Nedostasuvaat", (totalAssets - census.Items.Count).ToString(), "#991b1b"),
                            ("Osteteni", census.Items.Count(i => i.Status == CensusItemStatus.Damaged).ToString(), "#854d0e"),
                        })
                        {
                            row.RelativeItem().Border(1).BorderColor("#e2e8f0")
                                .Padding(10).Column(c =>
                                {
                                    c.Item().Text(value).FontSize(20).Bold()
                                        .FontColor(color).AlignCenter();
                                    c.Item().Text(label).FontSize(9)
                                        .FontColor(color).AlignCenter();
                                });
                        }
                    });

                    // Tabela so skenirani sredstva
                    col.Item().PaddingTop(10).Text("Skenirani Sredstva")
                        .FontSize(11).Bold();

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(3);
                            columns.RelativeColumn(1);
                            columns.RelativeColumn(2);
                        });

                        table.Header(header =>
                        {
                            foreach (var title in new[] { "Inv. Broj", "Ime", "Status", "Skeniral" })
                            {
                                header.Cell().Background("#1e3a5f").Padding(5)
                                    .Text(title).FontColor("#ffffff").Bold();
                            }
                        });

                        var isEven = false;
                        foreach (var item in census.Items)
                        {
                            var bg = isEven ? "#f8fafc" : "#ffffff";
                            isEven = !isEven;

                            table.Cell().Background(bg).Padding(5).Text(item.Asset?.InventoryNumber ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(item.Asset?.Name ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(item.Status.ToString());
                            table.Cell().Background(bg).Padding(5).Text(
                                item.ScannedBy != null
                                    ? $"{item.ScannedBy.FirstName} {item.ScannedBy.LastName}"
                                    : "-");
                        }
                    });
                });

                page.Footer().AlignCenter()
                    .Text(x =>
                    {
                        x.Span("Strana ");
                        x.CurrentPageNumber();
                        x.Span(" od ");
                        x.TotalPages();
                    });
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel - Izvestaj za popis ───────────────────────────────
    public async Task<byte[]> GenerateCensusExcelAsync(int censusId)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
                .ThenInclude(i => i.Asset)
            .Include(c => c.Items)
                .ThenInclude(i => i.ScannedBy)
            .FirstOrDefaultAsync(c => c.Id == censusId);

        if (census == null) throw new Exception($"Popis so ID {censusId} ne postoi.");

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add($"Popis {census.Year}");

        // Naslov
        ws.Cell(1, 1).Value = $"Popis {census.Year} - {census.Status}";
        ws.Range(1, 1, 1, 4).Merge().Style
            .Font.SetBold(true).Font.SetFontSize(14)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        // Header
        var headers = new[] { "Inv. Broj", "Ime", "Status", "Skeniral" };
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(3, i + 1);
            cell.Value = headers[i];
            cell.Style
                .Font.SetBold(true)
                .Font.SetFontColor(XLColor.White)
                .Fill.SetBackgroundColor(XLColor.FromHtml("#1e3a5f"));
        }

        // Podatoci
        int row = 4;
        foreach (var item in census.Items)
        {
            ws.Cell(row, 1).Value = item.Asset?.InventoryNumber ?? "-";
            ws.Cell(row, 2).Value = item.Asset?.Name ?? "-";
            ws.Cell(row, 3).Value = item.Status.ToString();
            ws.Cell(row, 4).Value = item.ScannedBy != null
                ? $"{item.ScannedBy.FirstName} {item.ScannedBy.LastName}"
                : "-";

            if (row % 2 == 0)
                ws.Range(row, 1, row, 4).Style.Fill.SetBackgroundColor(XLColor.FromHtml("#f8fafc"));

            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }
}