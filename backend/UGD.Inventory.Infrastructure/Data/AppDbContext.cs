using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;

namespace UGD.Inventory.Infrastructure.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Asset> Assets => Set<Asset>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Location> Locations => Set<Location>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<AuditLog> AuditLogs => Set<AuditLog>();
    public DbSet<AssetTransfer> AssetTransfers => Set<AssetTransfer>();
    //public DbSet<Census> Censuses => Set<Census>();
    public DbSet<Census> Censuses { get; set; }
    public DbSet<CensusItem> CensusItems => Set<CensusItem>();
    public DbSet<CensusEmployee> CensusEmployees { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        // Unikatni indeksi za sledenje
        modelBuilder.Entity<Asset>()
            .HasIndex(a => a.InventoryNumber).IsUnique();
        modelBuilder.Entity<Asset>()
            .HasIndex(a => a.QrCode).IsUnique();

        // Relacija Asset - Employee (ako se izbrise vraboten, sredstvoto stanuva slobodno)
        modelBuilder.Entity<Asset>()
            .HasOne(a => a.Employee)
            .WithMany(e => e.AssignedAssets)
            .HasForeignKey(a => a.EmployeeId)
            .OnDelete(DeleteBehavior.SetNull);

        // Zastita na AuditLog (ne smee da se brise istorija)
        modelBuilder.Entity<AuditLog>()
            .HasOne(a => a.Asset)
            .WithMany(a => a.AuditLogs)
            .HasForeignKey(a => a.AssetId)
            .OnDelete(DeleteBehavior.Restrict);

        // Hierarhija na kategorii
        modelBuilder.Entity<Category>()
            .HasOne(c => c.ParentCategory)
            .WithMany(c => c.SubCategories)
            .HasForeignKey(c => c.ParentCategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        // Zastita od konflikti pri brisenje na vraboteni i lokacii
        modelBuilder.Entity<AssetTransfer>()
            .HasOne(t => t.FromEmployee)
            .WithMany(e => e.FromTransfers)
            .HasForeignKey(t => t.FromEmployeeId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<AssetTransfer>()
            .HasOne(t => t.ToEmployee)
            .WithMany(e => e.ToTransfers)
            .HasForeignKey(t => t.ToEmployeeId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<AssetTransfer>()
            .HasOne(t => t.FromLocation)
            .WithMany(l => l.FromTransfers)
            .HasForeignKey(t => t.FromLocationId)
            .OnDelete(DeleteBehavior.NoAction);

        modelBuilder.Entity<AssetTransfer>()
            .HasOne(t => t.ToLocation)
            .WithMany(l => l.ToTransfers)
            .HasForeignKey(t => t.ToLocationId)
            .OnDelete(DeleteBehavior.NoAction);

        // Zastita na stavki od popis
        modelBuilder.Entity<CensusItem>()
            .HasOne(ci => ci.Asset)
            .WithMany(a => a.CensusItems)
            .HasForeignKey(ci => ci.AssetId)
            .OnDelete(DeleteBehavior.Restrict);

        // Odgovornost pri skeniranje
        modelBuilder.Entity<CensusItem>()
            .HasOne(ci => ci.ScannedBy)
            .WithMany(e => e.ScannedItems)
            .HasForeignKey(ci => ci.ScannedByEmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

        // Definiranje preciznost za decimalni vrednosti
        modelBuilder.Entity<Asset>()
        .Property(a => a.PurchaseValue)
        .HasPrecision(18, 2);

        modelBuilder.Entity<CensusEmployee>()
        .HasKey(x => new { x.CensusId, x.EmployeeId });

        modelBuilder.Entity<CensusEmployee>()
            .HasOne(x => x.Census)
            .WithMany(x => x.CensusEmployees)
            .HasForeignKey(x => x.CensusId);

        modelBuilder.Entity<CensusEmployee>()
            .HasOne(x => x.Employee)
            .WithMany()
            .HasForeignKey(x => x.EmployeeId);
    }
}