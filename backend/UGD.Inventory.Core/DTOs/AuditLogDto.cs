// UGD.Inventory.Core/DTOs/AuditLogDto.cs
namespace UGD.Inventory.Core.DTOs;

public class AuditLogDto
{
    public int Id { get; set; }

    // Tip na akcija (npr. "Update", "Delete", "Create")
    public string Action { get; set; } = string.Empty;

    // Korisnichko ime na operatorot
    public string PerformedBy { get; set; } = string.Empty;

    // Mrezna lokacija od kade e napravena promenata
    public string? IpAddress { get; set; }

    // JSON ili tekstualna reprezentacija na podatocite pred i po promenata
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }

    public DateTime Timestamp { get; set; }

    // Referenca kon sredstvoto za polesno filtriranje vo React
    public string AssetName { get; set; } = string.Empty;
    public string AssetInventoryNumber { get; set; } = string.Empty;
}