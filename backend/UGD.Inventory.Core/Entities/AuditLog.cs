namespace UGD.Inventory.Core.Entities;

public class AuditLog
{
    public int Id { get; set; }

    // Akcijata koja bila izvrsena (pr. Update, Delete, StatusChange)
    public string Action { get; set; } = string.Empty;

    // Identitet na korisnikot (Email ili Azure ObjectId)
    public string PerformedBy { get; set; } = string.Empty;
    public string? IpAddress { get; set; }

    // Detali za promenata vo JSON format
    public string? OldValue { get; set; }
    public string? NewValue { get; set; }

    // Vreme na izvrsuvanje na akcijata
    public DateTime Timestamp { get; set; } = DateTime.UtcNow;

    // Sredstvoto na koe se odnesuva logot
    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;
}