namespace UGD.Inventory.Core.Entities;

public enum UserRole
{
    Administrator, // IT oddel, celosen pristap
    Manager,       // Rakovoditel (Dekan, Direktor) - Pregled na svoja edinica
    Referent,      // Vnes na sredstva, QR, zadolzuvanje
    Commission,    // Clen na komisija za popis
    Employee       // Vraboten, pregled na sopstveno zadolzuvanje
}

public class Employee
{
    public int Id { get; set; }
    public string AzureAdObjectId { get; set; } = string.Empty; // Unikatna referenca kon Azure AD
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Department { get; set; }
    public UserRole Role { get; set; }

    // Predmeti zadolzeni na ovoj vraboten
    public ICollection<Asset> AssignedAssets { get; set; } = new List<Asset>();

    // Transferi inicirani ili odobreni od ovoj korisnik
    public ICollection<AssetTransfer> FromTransfers { get; set; } = new List<AssetTransfer>();

    // Transferi primeni ili nasoceni kon ovoj korisnik
    public ICollection<AssetTransfer> ToTransfers { get; set; } = new List<AssetTransfer>();

    // Stavki skenirani od ovoj korisnik za vreme na popis
    public ICollection<CensusItem> ScannedItems { get; set; } = new List<CensusItem>();
}