// UGD.Inventory.Core/DTOs/AssetDto.cs
namespace UGD.Inventory.Core.DTOs;

public class AssetDto
{
    public int Id { get; set; }
    public string InventoryNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; } // Opisat e opcionalen
    public string QrCode { get; set; } = string.Empty;
    public string Status { get; set; } = string.Empty; // Primer: Aktivno, Otpisano, Na servis
    public DateTime PurchaseDate { get; set; }
    public decimal? PurchaseValue { get; set; }
    public string? Supplier { get; set; }
    public string? DocumentPath { get; set; } // Pateka do faktura ili revers
    public DateTime CreatedAt { get; set; }

    // Mapirani polinja od relaciite - React go gleda samo imeto, ne celiot objekt
    public string CategoryName { get; set; } = string.Empty;
    public string LocationName { get; set; } = string.Empty;
    public string? EmployeeName { get; set; } // Moze da bide null ako ne e zadolzeno na nikogo
}