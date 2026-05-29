// UGD.Inventory.Core/DTOs/CreateAssetDto.cs
namespace UGD.Inventory.Core.DTOs;

public class CreateAssetDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? InventoryNumber { get; set; }
    public DateTime PurchaseDate { get; set; }
    public decimal? PurchaseValue { get; set; }
    public string? Supplier { get; set; }
    public string? DocumentPath { get; set; }
    public int CategoryId { get; set; }
    public int LocationId { get; set; }
    public int? EmployeeId { get; set; }
    public string Status { get; set; } = "New";
}