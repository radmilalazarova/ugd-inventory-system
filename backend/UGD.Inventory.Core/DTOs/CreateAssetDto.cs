// UGD.Inventory.Core/DTOs/CreateAssetDto.cs
namespace UGD.Inventory.Core.DTOs;

public class CreateAssetDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Ako korisnikot ne vnese broj, backend-ot ke generira nov (npr. UGD-2026-001)
    public string? InventoryNumber { get; set; }

    public DateTime PurchaseDate { get; set; }
    public decimal? PurchaseValue { get; set; }
    public string? Supplier { get; set; }
    public string? DocumentPath { get; set; }

    // Referenci preku ID - React gi praka kako broevi od dropdown menija
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public int? EmployeeId { get; set; } // Moze da ostane prazno pri prvoto zaveduvanje
}