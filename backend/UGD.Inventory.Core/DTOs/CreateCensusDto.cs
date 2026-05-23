// UGD.Inventory.Core/DTOs/CreateCensusDto.cs
// Go primame od klientot koga se kreira nov popis

namespace UGD.Inventory.Core.DTOs;

public class CreateCensusDto
{
    public int Year { get; set; }
    public List<int> EmployeeIds { get; set; } = new();
}