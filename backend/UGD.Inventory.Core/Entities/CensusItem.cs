namespace UGD.Inventory.Core.Entities;

public enum CensusItemStatus
{
    Found,   // Konstatirano na lice mesto
    Missing, // Nedostasuva pri proverka
    Damaged  // Najdeno vo ostetena sostojba
}

public class CensusItem
{
    public int Id { get; set; }
    public CensusItemStatus Status { get; set; }
    public string? Comment { get; set; }

    // Pateka do fotografija od sredstvoto napravena pri popisot
    public string? PhotoPath { get; set; }
    public DateTime ScannedAt { get; set; }

    // Vreme na prenos na podatocite do serverot
    public DateTime? SyncedAt { get; set; }
    public bool IsSynced { get; set; } = false;

    // Povrzanost so glavniot nastan za popis
    public int CensusId { get; set; }
    public Census Census { get; set; } = null!;

    // Povrzanost so samoto sredstvo
    public int AssetId { get; set; }
    public Asset Asset { get; set; } = null!;

    // Vraboten (clen na komisija) koj go izvrsil skeniranjeto
    public int ScannedByEmployeeId { get; set; }
    public Employee ScannedBy { get; set; } = null!;
}