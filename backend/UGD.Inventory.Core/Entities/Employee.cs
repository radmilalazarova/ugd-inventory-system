// UGD.Inventory.Core/Entities/Employee.cs
// Модел за вработен — сега со Username и PasswordHash
// за локален login без Azure AD

namespace UGD.Inventory.Core.Entities;

public enum UserRole
{
    Administrator,  // Целосен пристап
    Manager,        // Прегледува извештаи за своја единица
    Referent,       // Внес на средства, QR, задолжување
    Commission,     // Само попис
    Employee        // Само свои средства
}

public class Employee
{
    public int Id { get; set; }

    // Порано беше само за Azure AD — сега е username за login
    public string AzureAdObjectId { get; set; } = string.Empty;

    // Нови полиња за локален login
    public string Username { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Department { get; set; }
    public UserRole Role { get; set; }
    public bool IsActive { get; set; } = true;

    // Релации
    public ICollection<Asset> AssignedAssets { get; set; } = new List<Asset>();
    public ICollection<AssetTransfer> FromTransfers { get; set; } = new List<AssetTransfer>();
    public ICollection<AssetTransfer> ToTransfers { get; set; } = new List<AssetTransfer>();
    public ICollection<CensusItem> ScannedItems { get; set; } = new List<CensusItem>();
}