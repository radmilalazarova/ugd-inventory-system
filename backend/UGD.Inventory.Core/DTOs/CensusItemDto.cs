// UGD.Inventory.Core/DTOs/CensusItemDto.cs
// Go vrakame na klientot - poedinechen skenirano sredstvo

namespace UGD.Inventory.Core.DTOs;

public class CensusItemDto
{
    public int Id { get; set; }
    public string Status { get; set; } = string.Empty;
    public string? Comment { get; set; }
    public string? PhotoPath { get; set; }
    public DateTime ScannedAt { get; set; }
    public bool IsSynced { get; set; }

    public string AssetName { get; set; } = string.Empty;
    public string AssetInventoryNumber { get; set; } = string.Empty;
    public string ScannedByName { get; set; } = string.Empty;
}