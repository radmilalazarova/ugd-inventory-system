// UGD.Inventory.API/Services/ReportService.cs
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
    Task<byte[]> GenerateWarehousePdfAsync();
    Task<byte[]> GenerateWarehouseExcelAsync();
    Task<byte[]> GenerateWriteOffPdfAsync();
    Task<byte[]> GenerateWriteOffExcelAsync();
}

public class ReportService : IReportService
{
    private readonly AppDbContext _context;

    private const string COLOR_HEADER = "#1e3a5f";
    private const string COLOR_ROW_ALT = "#f8fafc";
    private const string COLOR_WHITE = "#ffffff";

    public ReportService(AppDbContext context)
    {
        _context = context;
        QuestPDF.Settings.License = LicenseType.Community;
    }

    // ─── Помошна функција за PDF header ────────────────────────
    private void BuildPdfHeader(PageDescriptor page, string title, string subtitle = "")
    {
        page.Header().Column(col =>
        {
            col.Item().Text("Универзитет Гоце Делчев — Штип")
                .FontSize(13).Bold().AlignCenter();
            col.Item().Text(title)
                .FontSize(11).AlignCenter();
            if (!string.IsNullOrEmpty(subtitle))
                col.Item().Text(subtitle).FontSize(9).AlignCenter();
            col.Item().Text($"Датум: {DateTime.Now:dd.MM.yyyy}")
                .FontSize(9).AlignCenter();
            col.Item().PaddingVertical(5).LineHorizontal(1);
        });
    }

    private void BuildPdfFooter(PageDescriptor page)
    {
        page.Footer().AlignCenter().Text(x =>
        {
            x.Span("Страна ");
            x.CurrentPageNumber();
            x.Span(" од ");
            x.TotalPages();
        });
    }

    // ─── Помошна функција за Excel header ──────────────────────
    private void BuildExcelTitle(IXLWorksheet ws, string title, int cols)
    {
        ws.Cell(1, 1).Value = "Универзитет Гоце Делчев — Штип";
        ws.Range(1, 1, 1, cols).Merge().Style
            .Font.SetBold(true).Font.SetFontSize(13)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(2, 1).Value = title;
        ws.Range(2, 1, 2, cols).Merge().Style
            .Font.SetFontSize(11)
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);

        ws.Cell(3, 1).Value = $"Датум: {DateTime.Now:dd.MM.yyyy}";
        ws.Range(3, 1, 3, cols).Merge().Style
            .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
    }

    private void BuildExcelHeader(IXLWorksheet ws, string[] headers, int row)
    {
        for (int i = 0; i < headers.Length; i++)
        {
            var cell = ws.Cell(row, i + 1);
            cell.Value = headers[i];
            cell.Style
                .Font.SetBold(true)
                .Font.SetFontColor(XLColor.White)
                .Fill.SetBackgroundColor(XLColor.FromHtml(COLOR_HEADER))
                .Alignment.SetHorizontal(XLAlignmentHorizontalValues.Center);
        }
    }

    // ─── PDF — Листа на средства ────────────────────────────────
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

                BuildPdfHeader(page, "Инвентарна Листа на Средства");

                page.Content().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(3);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(1);
                    });

                    table.Header(header =>
                    {
                        foreach (var title in new[] { "Инв. Број", "Име", "Категорија", "Локација", "Вработен", "Статус" })
                            header.Cell().Background(COLOR_HEADER).Padding(5)
                                .Text(title).FontColor(COLOR_WHITE).Bold();
                    });

                    var isEven = false;
                    foreach (var asset in assets)
                    {
                        var bg = isEven ? COLOR_ROW_ALT : COLOR_WHITE;
                        isEven = !isEven;

                        table.Cell().Background(bg).Padding(5).Text(asset.InventoryNumber);
                        table.Cell().Background(bg).Padding(5).Text(asset.Name);
                        table.Cell().Background(bg).Padding(5).Text(asset.Category?.Name ?? "-");
                        table.Cell().Background(bg).Padding(5).Text($"{asset.Location?.Building} - {asset.Location?.Room}");
                        table.Cell().Background(bg).Padding(5).Text(
                            asset.Employee != null ? $"{asset.Employee.FirstName} {asset.Employee.LastName}" : "Магацин");
                        table.Cell().Background(bg).Padding(5).Text(asset.Status.ToMacedonianLatin());
                    }
                });

                BuildPdfFooter(page);
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel — Листа на средства ──────────────────────────────
    public async Task<byte[]> GenerateAssetsExcelAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Средства");

        BuildExcelTitle(ws, "Инвентарна Листа на Средства", 7);
        BuildExcelHeader(ws, new[] { "Инв. Број", "Ime", "Опис", "Категорија", "Локација", "Вработен", "Статус" }, 5);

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
                : "Магацин";
            ws.Cell(row, 7).Value = asset.Status.ToMacedonianLatin();

            if (row % 2 == 0)
                ws.Range(row, 1, row, 7).Style.Fill.SetBackgroundColor(XLColor.FromHtml(COLOR_ROW_ALT));

            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // ─── PDF — Извештај за попис ────────────────────────────────
    public async Task<byte[]> GenerateCensusPdfAsync(int censusId)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
                .ThenInclude(i => i.Asset)
            .Include(c => c.Items)
                .ThenInclude(i => i.ScannedBy)
            .FirstOrDefaultAsync(c => c.Id == censusId);

        if (census == null)
            throw new Exception($"Попис со ID {censusId} не постои.");

        var expectedAssets = await _context.Assets
            .Where(a => a.Status != AssetStatus.WriteOff)
            .CountAsync();

        var scannedCount = census.Items.Count;
        var damagedCount = census.Items.Count(i => i.Status == CensusItemStatus.Damaged);
        var missingCount = expectedAssets - scannedCount;

        var scannedAssetIds = census.Items.Select(i => i.AssetId).ToHashSet();
        var missingAssets = await _context.Assets
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .Where(a => a.Status != AssetStatus.WriteOff && !scannedAssetIds.Contains(a.Id))
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                BuildPdfHeader(page,
                    $"Извештај за Попис {census.Year}",
                    $"Статус: {census.Status}");

                page.Content().Column(col =>
                {
                    col.Item().PaddingVertical(10).Row(row =>
                    {
                        foreach (var (label, value, color) in new[]
                        {
                            ("Вкупно (активни)", expectedAssets.ToString(), "#1e40af"),
                            ("Скенирани", scannedCount.ToString(), "#166534"),
                            ("Недостасуваат", missingCount < 0 ? "0" : missingCount.ToString(), "#991b1b"),
                            ("Оштетени", damagedCount.ToString(), "#854d0e"),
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

                    col.Item().PaddingTop(10).Text("Скенирани Средства").FontSize(11).Bold();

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
                            foreach (var title in new[] { "Инв. Број", "Ime", "Статус", "Скенирал" })
                                header.Cell().Background(COLOR_HEADER).Padding(5)
                                    .Text(title).FontColor(COLOR_WHITE).Bold();
                        });

                        var isEven = false;
                        foreach (var item in census.Items)
                        {
                            var bg = isEven ? COLOR_ROW_ALT : COLOR_WHITE;
                            isEven = !isEven;

                            table.Cell().Background(bg).Padding(5).Text(item.Asset?.InventoryNumber ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(item.Asset?.Name ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(item.Status.ToMacedonianLatin());
                            table.Cell().Background(bg).Padding(5).Text(
                                item.ScannedBy != null
                                    ? $"{item.ScannedBy.FirstName} {item.ScannedBy.LastName}"
                                    : "-");
                        }
                    });

                    if (missingAssets.Any())
                    {
                        col.Item().PaddingTop(15).Text("Недостасувачки Средства (не скенирани)")
                            .FontSize(11).Bold().FontColor("#991b1b");

                        col.Item().Table(table =>
                        {
                            table.ColumnsDefinition(columns =>
                            {
                                columns.RelativeColumn(2);
                                columns.RelativeColumn(3);
                                columns.RelativeColumn(2);
                                columns.RelativeColumn(2);
                            });

                            table.Header(header =>
                            {
                                foreach (var title in new[] { "Инв. Број", "Ime", "Локација", "Одговорен" })
                                    header.Cell().Background("#991b1b").Padding(5)
                                        .Text(title).FontColor(COLOR_WHITE).Bold();
                            });

                            var isEven = false;
                            foreach (var asset in missingAssets)
                            {
                                var bg = isEven ? "#fff1f1" : COLOR_WHITE;
                                isEven = !isEven;

                                table.Cell().Background(bg).Padding(5).Text(asset.InventoryNumber);
                                table.Cell().Background(bg).Padding(5).Text(asset.Name);
                                table.Cell().Background(bg).Padding(5).Text(
                                    $"{asset.Location?.Building} - {asset.Location?.Room}");
                                table.Cell().Background(bg).Padding(5).Text(
                                    asset.Employee != null
                                        ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                                        : "Магацин");
                            }
                        });
                    }
                });

                BuildPdfFooter(page);
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel — Извештај за попис ──────────────────────────────
    public async Task<byte[]> GenerateCensusExcelAsync(int censusId)
    {
        var census = await _context.Censuses
            .Include(c => c.Items)
                .ThenInclude(i => i.Asset)
            .Include(c => c.Items)
                .ThenInclude(i => i.ScannedBy)
            .FirstOrDefaultAsync(c => c.Id == censusId);

        if (census == null)
            throw new Exception($"Попис со ID {censusId} не постои.");

        var scannedAssetIds = census.Items.Select(i => i.AssetId).ToHashSet();
        var missingAssets = await _context.Assets
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .Where(a => a.Status != AssetStatus.WriteOff && !scannedAssetIds.Contains(a.Id))
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        using var workbook = new XLWorkbook();

        var ws1 = workbook.Worksheets.Add("Скенирани");
        BuildExcelTitle(ws1, $"Попис {census.Year} — Скенирани средства", 4);
        BuildExcelHeader(ws1, new[] { "Инв. Број", "Ime", "Статус", "Скенирал" }, 5);

        int row = 6;
        foreach (var item in census.Items)
        {
            ws1.Cell(row, 1).Value = item.Asset?.InventoryNumber ?? "-";
            ws1.Cell(row, 2).Value = item.Asset?.Name ?? "-";
            ws1.Cell(row, 3).Value = item.Status.ToMacedonianLatin();
            ws1.Cell(row, 4).Value = item.ScannedBy != null
                ? $"{item.ScannedBy.FirstName} {item.ScannedBy.LastName}"
                : "-";

            if (row % 2 == 0)
                ws1.Range(row, 1, row, 4).Style.Fill.SetBackgroundColor(XLColor.FromHtml(COLOR_ROW_ALT));
            row++;
        }
        ws1.Columns().AdjustToContents();

        var ws2 = workbook.Worksheets.Add("Недостасуваат");
        BuildExcelTitle(ws2, $"Попис {census.Year} — Недостасувачки средства", 4);
        BuildExcelHeader(ws2, new[] { "Инв. Број", "Ime", "Локација", "Одговорен" }, 5);

        row = 6;
        foreach (var asset in missingAssets)
        {
            ws2.Cell(row, 1).Value = asset.InventoryNumber;
            ws2.Cell(row, 2).Value = asset.Name;
            ws2.Cell(row, 3).Value = $"{asset.Location?.Building} - {asset.Location?.Room}";
            ws2.Cell(row, 4).Value = asset.Employee != null
                ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                : "Магацин";

            ws2.Range(row, 1, row, 4).Style.Fill.SetBackgroundColor(
                row % 2 == 0 ? XLColor.FromHtml("#fff1f1") : XLColor.White);
            row++;
        }
        ws2.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // ─── PDF — Средства во магацин ───────────────────────────────
    public async Task<byte[]> GenerateWarehousePdfAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Where(a => a.EmployeeId == null && a.Status != AssetStatus.WriteOff)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                BuildPdfHeader(page, "Средства во Магацин (без задолжено лице)");

                page.Content().Column(col =>
                {
                    col.Item().PaddingBottom(8).Text($"Вкупно незадолжени: {assets.Count}")
                        .Bold().FontSize(10);

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(3);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(1);
                        });

                        table.Header(header =>
                        {
                            foreach (var title in new[] { "Инв. Број", "Ime", "Категорија", "Локација", "Статус" })
                                header.Cell().Background(COLOR_HEADER).Padding(5)
                                    .Text(title).FontColor(COLOR_WHITE).Bold();
                        });

                        var isEven = false;
                        foreach (var asset in assets)
                        {
                            var bg = isEven ? COLOR_ROW_ALT : COLOR_WHITE;
                            isEven = !isEven;

                            table.Cell().Background(bg).Padding(5).Text(asset.InventoryNumber);
                            table.Cell().Background(bg).Padding(5).Text(asset.Name);
                            table.Cell().Background(bg).Padding(5).Text(asset.Category?.Name ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(
                                $"{asset.Location?.Building} - {asset.Location?.Room}");
                            table.Cell().Background(bg).Padding(5).Text(asset.Status.ToMacedonianLatin());
                        }
                    });
                });

                BuildPdfFooter(page);
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel — Средства во магацин ────────────────────────────
    public async Task<byte[]> GenerateWarehouseExcelAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Where(a => a.EmployeeId == null && a.Status != AssetStatus.WriteOff)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Магацин");

        BuildExcelTitle(ws, "Средства во Магацин (без задолжено лице)", 5);
        ws.Cell(4, 1).Value = $"Вкупно незадолжени: {assets.Count}";
        ws.Range(4, 1, 4, 5).Merge().Style.Font.SetBold(true);

        BuildExcelHeader(ws, new[] { "Инв. Број", "Ime", "Категорија", "Локација", "Статус" }, 6);

        int row = 7;
        foreach (var asset in assets)
        {
            ws.Cell(row, 1).Value = asset.InventoryNumber;
            ws.Cell(row, 2).Value = asset.Name;
            ws.Cell(row, 3).Value = asset.Category?.Name ?? "-";
            ws.Cell(row, 4).Value = $"{asset.Location?.Building} - {asset.Location?.Room}";
            ws.Cell(row, 5).Value = asset.Status.ToMacedonianLatin();

            if (row % 2 == 0)
                ws.Range(row, 1, row, 5).Style.Fill.SetBackgroundColor(XLColor.FromHtml(COLOR_ROW_ALT));
            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

    // ─── PDF — Отпишани средства ─────────────────────────────────
    public async Task<byte[]> GenerateWriteOffPdfAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .Where(a => a.Status == AssetStatus.WriteOff)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4.Landscape());
                page.Margin(1, Unit.Centimetre);
                page.DefaultTextStyle(x => x.FontSize(9));

                BuildPdfHeader(page, "Листа на Отпишани Средства");

                page.Content().Column(col =>
                {
                    col.Item().PaddingBottom(8).Text($"Вкупно отпишани: {assets.Count}")
                        .Bold().FontSize(10);

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(3);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                            columns.RelativeColumn(2);
                        });

                        table.Header(header =>
                        {
                            foreach (var title in new[] { "Инв. Број", "Ime", "Категорија", "Локација", "Последен одговорен" })
                                header.Cell().Background("#7f1d1d").Padding(5)
                                    .Text(title).FontColor(COLOR_WHITE).Bold();
                        });

                        var isEven = false;
                        foreach (var asset in assets)
                        {
                            var bg = isEven ? "#fff1f1" : COLOR_WHITE;
                            isEven = !isEven;

                            table.Cell().Background(bg).Padding(5).Text(asset.InventoryNumber);
                            table.Cell().Background(bg).Padding(5).Text(asset.Name);
                            table.Cell().Background(bg).Padding(5).Text(asset.Category?.Name ?? "-");
                            table.Cell().Background(bg).Padding(5).Text(
                                $"{asset.Location?.Building} - {asset.Location?.Room}");
                            table.Cell().Background(bg).Padding(5).Text(
                                asset.Employee != null
                                    ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                                    : "-");
                        }
                    });
                });

                BuildPdfFooter(page);
            });
        });

        return document.GeneratePdf();
    }

    // ─── Excel — Отпишани средства ───────────────────────────────
    public async Task<byte[]> GenerateWriteOffExcelAsync()
    {
        var assets = await _context.Assets
            .Include(a => a.Category)
            .Include(a => a.Location)
            .Include(a => a.Employee)
            .Where(a => a.Status == AssetStatus.WriteOff)
            .OrderBy(a => a.InventoryNumber)
            .ToListAsync();

        using var workbook = new XLWorkbook();
        var ws = workbook.Worksheets.Add("Отпис");

        BuildExcelTitle(ws, "Листа на Отпишани Средства", 5);
        ws.Cell(4, 1).Value = $"Вкупно отпишани: {assets.Count}";
        ws.Range(4, 1, 4, 5).Merge().Style.Font.SetBold(true);

        BuildExcelHeader(ws, new[] { "Инв. Број", "Ime", "Категорија", "Локација", "Последен одговорен" }, 6);

        int row = 7;
        foreach (var asset in assets)
        {
            ws.Cell(row, 1).Value = asset.InventoryNumber;
            ws.Cell(row, 2).Value = asset.Name;
            ws.Cell(row, 3).Value = asset.Category?.Name ?? "-";
            ws.Cell(row, 4).Value = $"{asset.Location?.Building} - {asset.Location?.Room}";
            ws.Cell(row, 5).Value = asset.Employee != null
                ? $"{asset.Employee.FirstName} {asset.Employee.LastName}"
                : "-";

            ws.Range(row, 1, row, 5).Style.Fill.SetBackgroundColor(
                row % 2 == 0 ? XLColor.FromHtml("#fff1f1") : XLColor.White);
            row++;
        }

        ws.Columns().AdjustToContents();

        using var stream = new MemoryStream();
        workbook.SaveAs(stream);
        return stream.ToArray();
    }

} // ← ОВА ЈА ЗАТВОРА ReportService КЛАСАТА

// StatusExtensions е НАДВОР од ReportService — ова е исправно
public static class StatusExtensions
{
    public static string ToMacedonianLatin(this AssetStatus status)
    {
        return status.ToString().ToLower() switch
        {
            "new" => "Ново",
            "good" => "Исправно",
            "damaged" => "Оштетено",
            "writeoff" => "Отпишано",
            "stored" => "Во магацин",
            _ => status.ToString()
        };
    }

    public static string ToMacedonianLatin(this CensusItemStatus status)
    {
        return status.ToString().ToLower() switch
        {
            "ok" => "Во ред",
            "damaged" => "Оштетено",
            "missing" => "Недостасуваат",
            _ => status.ToString()
        };
    }

    public static string ToMacedonianLatin(this object status)
    {
        if (status == null) return "-";
        return status.ToString()!.ToLower() switch
        {
            "draft" => "Во подготовка",
            "active" => "Активен",
            "completed" => "Завршен",
            _ => status.ToString()!
        };
    }
}