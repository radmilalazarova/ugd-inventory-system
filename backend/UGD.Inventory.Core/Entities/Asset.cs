namespace UGD.Inventory.Core.Entities;

public enum AssetStatus
{
    New,      // Novo
    Good,     // Ispravno
    Damaged,  // Osteteno
    WriteOff  // Otpisano
}

public class Asset
{
    public int Id { get; set; }
    public string InventoryNumber { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string QrCode { get; set; } = string.Empty;
    public AssetStatus Status { get; set; } = AssetStatus.New;
    public DateTime PurchaseDate { get; set; }
    public decimal? PurchaseValue { get; set; }
    public string? Supplier { get; set; }

    // Pateka do skenirana faktura ili dokumentacija
    public string? DocumentPath { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }

    // Relacija so kategorija
    public int CategoryId { get; set; }
    public Category Category { get; set; } = null!;

    // Relacija so lokacija
    public int LocationId { get; set; }
    public Location Location { get; set; } = null!;

    // Relacija so vraboten (opcionalno ako e vo magacin)
    public int? EmployeeId { get; set; }
    public Employee? Employee { get; set; }

    // Kolekcii za istorija i evidencija
    public ICollection<AuditLog> AuditLogs { get; set; } = new List<AuditLog>();
    public ICollection<AssetTransfer> Transfers { get; set; } = new List<AssetTransfer>();
    public ICollection<CensusItem> CensusItems { get; set; } = new List<CensusItem>();
}
