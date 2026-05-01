// UGD.Inventory.Core/DTOs/CreateTransferDto.cs
namespace UGD.Inventory.Core.DTOs;

public class CreateTransferDto
{
    // Identifikator na sredstvoto koe se premestuva
    public int AssetId { get; set; }

    // Opcionalna pricina za transferot (npr. "Popravka", "Novo zadolzuvanje")
    public string? Notes { get; set; }

    // Noviot sopstvenik (moze da bide null ako se vraka vo magacin)
    public int? ToEmployeeId { get; set; }

    // Novata prostorija (moze da bide null ako lokacijata ne se menuva)
    public int? ToLocationId { get; set; }
}