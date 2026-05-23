namespace UGD.Inventory.Core.Entities;

public enum CensusStatus
{
    Active,    // Popisot e vo tek
    Completed  // Popisot e zaklucen
}

public class Census
{
    public int Id { get; set; }
    public int Year { get; set; }
    public CensusStatus Status { get; set; } = CensusStatus.Active;

    // Vreme na pocetok na popisot
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    // Vreme na zatvoranje na popisot
    public DateTime? CompletedAt { get; set; }

    // Site skenirani stavki povrzani so ovoj popis
    public ICollection<CensusItem> Items { get; set; } = new List<CensusItem>();
    public ICollection<CensusEmployee> CensusEmployees { get; set; } = new List<CensusEmployee>();
}