// UGD.Inventory.Core/DTOs/UpdateAssetDto.cs
namespace UGD.Inventory.Core.DTOs;

public class UpdateAssetDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime PurchaseDate { get; set; }
    public decimal? PurchaseValue { get; set; }
    public string? Supplier { get; set; }
    public string? DocumentPath { get; set; }

    // Promena na relacii (npr. prefrlanje vo druga prostorija)
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public int? EmployeeId { get; set; }

    // Kluchno pole za sledenje na sostojbata (Aktivno, Rasperdeno, Otpisano)
    public string Status { get; set; } = string.Empty;
}