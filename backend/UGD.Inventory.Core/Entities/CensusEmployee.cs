namespace UGD.Inventory.Core.Entities;

public class CensusEmployee
{
    public int CensusId { get; set; }
    public Census Census { get; set; }

    public int EmployeeId { get; set; }
    public Employee Employee { get; set; }

    // улога во пописот (референт, супервизор итн.)
    public string Role { get; set; } = "REFEREE";
}