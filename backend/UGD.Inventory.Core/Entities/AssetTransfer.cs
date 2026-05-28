namespace UGD.Inventory.Core.Entities;

public class AssetTransfer
{
    public int Id { get; set; }
    public DateTime TransferDate { get; set; } = DateTime.UtcNow;

    // Korisnikot koj go vrsil vnosot na transferot
    public string PerformedBy { get; set; } = string.Empty;
    public string? Notes { get; set; }

    // Sredstvoto koe se prenesuva
    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;

    // Izvorno lice (moze da e null ako se zema od opsta lokacija)
    public int? FromEmployeeId { get; set; }
    public Employee? FromEmployee { get; set; }

    // Novo odgovorno lice
    public int? ToEmployeeId { get; set; }
    public Employee? ToEmployee { get; set; }

    // Izvorna lokacija
    public int? FromLocationId { get; set; }
    public Location? FromLocation { get; set; }

    // Nova lokacija
    public int? ToLocationId { get; set; }
    public Location? ToLocation { get; set; }
    public enum TransferStatus
    {
        Pending,
        Accepted,
        Rejected
    }

    public TransferStatus Status { get; set; } = TransferStatus.Pending;

    public DateTime? RespondedAt { get; set; }

    public string? ResponseComment { get; set; }
}