namespace UGD.Inventory.Core.Entities;

public enum LocationType
{
	Office,     // Kancelarija
	Hall,       // Sala
	Warehouse,  // Magacin
	Other       // Ostanato
}

public class Location
{
	public int Id { get; set; }
	public string Building { get; set; } = string.Empty;
	public string Floor { get; set; } = string.Empty;
	public string Room { get; set; } = string.Empty;
	public LocationType Type { get; set; }

	public ICollection<Asset> Assets { get; set; } = new List<Asset>();
	public ICollection<AssetTransfer> FromTransfers { get; set; } = new List<AssetTransfer>();
	public ICollection<AssetTransfer> ToTransfers { get; set; } = new List<AssetTransfer>();
}