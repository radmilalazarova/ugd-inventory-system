// UGD.Inventory.Core/DTOs/TransferDto.cs
namespace UGD.Inventory.Core.DTOs;

public class TransferDto
{
    public int Id { get; set; }
    public DateTime TransferDate { get; set; }

    // Korisnikot koj fizički go napravil transferot vo sistemot
    public string PerformedBy { get; set; } = string.Empty;
    public string? Notes { get; set; }

    // Osnovni informacii za sredstvoto koe se prenesuva
    public string AssetName { get; set; } = string.Empty;
    public string AssetInventoryNumber { get; set; } = string.Empty;

    // Relacii: Od kogo/kade -> Do kogo/kade (mapirani kako stringovi za React)
    public string? FromEmployeeName { get; set; }
    public string? ToEmployeeName { get; set; }
    public string? FromLocationName { get; set; }
    public string? ToLocationName { get; set; }
}