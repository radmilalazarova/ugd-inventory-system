namespace UGD.Inventory.Core.Entities;

public class Category
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    // Stranski kluc za povrzuvanje so roditelot
    public int? ParentCategoryId { get; set; }

    // Navigacisko svojstvo kon roditelot
    public Category? ParentCategory { get; set; }

    // Kolekcija od podkategorii (deca)
    public ICollection<Category> SubCategories { get; set; } = new List<Category>();

    // Kolekcija od predmeti vo ovaa kategorija
    public ICollection<Asset> Assets { get; set; } = new List<Asset>();
}