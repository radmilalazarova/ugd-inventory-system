// UGD.Inventory.Core/DTOs/CensusDto.cs
// Go vrakame na klientot - informacii za popis

namespace UGD.Inventory.Core.DTOs;

public class CensusDto
{
    public int Id { get; set; }
    public int Year { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime? CompletedAt { get; set; }

    // Statistiki za napredok
    public int TotalAssets { get; set; }      // Vkupen broj sredstva
    public int ScannedAssets { get; set; }    // Skenirani sredstva
    public int FoundAssets { get; set; }      // Konstatirani
    public int MissingAssets { get; set; }    // Nedostasuvacki
    public int DamagedAssets { get; set; }    // Osteteni
    public double ProgressPercent { get; set; } // % zavrseno
}