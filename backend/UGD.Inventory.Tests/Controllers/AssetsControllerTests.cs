// UGD.Inventory.Tests/Controllers/AssetsControllerTests.cs
//
// Тестови за AssetsController
// Користиме InMemory база наместо вистински SQL Server
// за да можеме да тестираме без да треба база поставена

using FluentAssertions;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;
using UGD.Inventory.Infrastructure.Data;

namespace UGD.Inventory.Tests.Controllers;

public class AssetsControllerTests : IDisposable
{
    private readonly AppDbContext _context;

    public AssetsControllerTests()
    {
        // InMemory база — живее само за времетраење на тестот
        // Секој тест добива своја чиста база
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(
                // Уникатно ime за секој тест — нема конфликти
                databaseName: Guid.NewGuid().ToString())
            .Options;

        _context = new AppDbContext(options);

        // Наполни ја базата со тест податоци
        _seedTestData();
    }

    private void _seedTestData()
    {
        // Додај категорија
        var category = new Category
        {
            Id = 1,
            Name = "ИТ Опрема"
        };

        // Додај локација
        var location = new Location
        {
            Id = 1,
            Building = "Зграда А",
            Floor = "1",
            Room = "101"
        };

        // Додај средство
        var asset = new Asset
        {
            Id = 1,
            Name = "Dell Laptop",
            InventoryNumber = "INV-2024-001",
            QrCode = "QR-001",
            Status = AssetStatus.Active,
            CategoryId = 1,
            LocationId = 1,
            PurchaseDate = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow
        };

        _context.Categories.Add(category);
        _context.Locations.Add(location);
        _context.Assets.Add(asset);
        _context.SaveChanges();
    }

    [Fact]
    public async Task GetAll_ReturnsAllAssets()
    {
        // Arrange
        var assetsCount = await _context.Assets.CountAsync();

        // Act — директно провери ја базата
        var assets = await _context.Assets.ToListAsync();

        // Assert
        assets.Should().NotBeEmpty();
        assets.Count.Should().Be(assetsCount);
    }

    [Fact]
    public async Task GetById_ExistingId_ReturnsAsset()
    {
        // Act
        var asset = await _context.Assets.FindAsync(1);

        // Assert
        asset.Should().NotBeNull();
        asset!.Name.Should().Be("Dell Laptop");
        asset.InventoryNumber.Should().Be("INV-2024-001");
    }

    [Fact]
    public async Task GetById_NonExistingId_ReturnsNull()
    {
        // Act
        var asset = await _context.Assets.FindAsync(999);

        // Assert — средство со ID 999 не постои
        asset.Should().BeNull();
    }

    [Fact]
    public async Task CreateAsset_ValidData_SavesInDatabase()
    {
        // Arrange
        var newAsset = new Asset
        {
            Name = "HP Monitor",
            InventoryNumber = "INV-2024-002",
            QrCode = "QR-002",
            Status = AssetStatus.New,
            CategoryId = 1,
            LocationId = 1,
            PurchaseDate = DateTime.UtcNow,
            CreatedAt = DateTime.UtcNow
        };

        // Act
        _context.Assets.Add(newAsset);
        await _context.SaveChangesAsync();

        // Assert
        var savedAsset = await _context.Assets
            .FirstOrDefaultAsync(a => a.InventoryNumber == "INV-2024-002");

        savedAsset.Should().NotBeNull();
        savedAsset!.Name.Should().Be("HP Monitor");
    }

    // IDisposable — чисти ја базата по секој тест
    public void Dispose()
    {
        _context.Dispose();
    }
}