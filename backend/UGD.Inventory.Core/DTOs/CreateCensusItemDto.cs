// UGD.Inventory.Core/DTOs/CreateCensusItemDto.cs
// Go primame od mobilnata aplikacija pri skeniranje

namespace UGD.Inventory.Core.DTOs;

public class CreateCensusItemDto
{
    public int CensusId { get; set; }
    public int AssetId { get; set; }
    public string Status { get; set; } = string.Empty; // Found, Missing, Damaged
    public string? Comment { get; set; }
    public string? PhotoPath { get; set; }
    public DateTime ScannedAt { get; set; }             // Za offline sync - koga e skenirano
    public bool IsSynced { get; set; } = true;
}