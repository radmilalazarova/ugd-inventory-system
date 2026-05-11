// UGD.Inventory.Tests/Services/RoleServiceTests.cs
//
// Тестови за RoleService — проверуваме дали правилно
// ги чита Azure AD групите и ги мапира во улоги.
//
// Секој тест метод = еден сценарио
// Naming convention: MetodКојСеТестира_Сценарио_ОчекуванРезултат

using FluentAssertions;
using Microsoft.Extensions.Configuration;
using System.Security.Claims;
using UGD.Inventory.API.Services;

namespace UGD.Inventory.Tests.Services;

public class RoleServiceTests
{
    // ── Setup — подготовка пред тестовите ─────────────────────

    private readonly IRoleService _roleService;

    // Лажни Group Object IDs за тестирање
    private const string AdminGroupId = "admin-group-id-123";
    private const string StaffGroupId = "staff-group-id-456";
    private const string CommissionGroupId = "commission-group-id-789";

    public RoleServiceTests()
    {
        // Направи лажна конфигурација со тест вредности
        // InMemoryCollection = речник кој симулира appsettings.json
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["AzureAdGroups:Admin"] = AdminGroupId,
                ["AzureAdGroups:Staff"] = StaffGroupId,
                ["AzureAdGroups:Commission"] = CommissionGroupId,
            })
            .Build();

        _roleService = new RoleService(configuration);
    }

    // ── Помошна функција — прави лажен корисник со групи ──────

    private static ClaimsPrincipal CreateUserWithGroups(
        params string[] groupIds)
    {
        // ClaimsPrincipal = JWT токен во .NET
        // Додаваме "groups" claims исто како Azure AD
        var claims = groupIds
            .Select(id => new Claim("groups", id))
            .ToList();

        // Додај и основни claims
        claims.Add(new Claim("oid", "test-user-oid-123"));
        claims.Add(new Claim("name", "Тест Корисник"));

        return new ClaimsPrincipal(
            new ClaimsIdentity(claims, "TestAuth"));
    }

    // ── Тестови ───────────────────────────────────────────────

    [Fact] // [Fact] = еден тест без параметри
    public void GetUserRole_UserInAdminGroup_ReturnsInventoryAdmin()
    {
        // Arrange — подготви го тестот
        var user = CreateUserWithGroups(AdminGroupId);

        // Act — изврши ја функцијата која ја тестираме
        var role = _roleService.GetUserRole(user);

        // Assert — провери дали резултатот е точен
        role.Should().Be("Inventory-Admin");
    }

    [Fact]
    public void GetUserRole_UserInStaffGroup_ReturnsInventoryStaff()
    {
        var user = CreateUserWithGroups(StaffGroupId);
        var role = _roleService.GetUserRole(user);
        role.Should().Be("Inventory-Staff");
    }

    [Fact]
    public void GetUserRole_UserInCommissionGroup_ReturnsInventoryCommission()
    {
        var user = CreateUserWithGroups(CommissionGroupId);
        var role = _roleService.GetUserRole(user);
        role.Should().Be("Inventory-Commission");
    }

    [Fact]
    public void GetUserRole_UserInNoGroup_ReturnsInventoryEmployee()
    {
        // Корисник без ниту една позната група → Employee
        var user = CreateUserWithGroups("unknown-group-id");
        var role = _roleService.GetUserRole(user);
        role.Should().Be("Inventory-Employee");
    }

    [Fact]
    public void GetUserRole_UserInMultipleGroups_ReturnsHighestRole()
    {
        // Корисник во и Admin и Staff група → треба да врати Admin
        // Admin има приоритет (се проверува прв во RoleService)
        var user = CreateUserWithGroups(AdminGroupId, StaffGroupId);
        var role = _roleService.GetUserRole(user);
        role.Should().Be("Inventory-Admin");
    }

    [Fact]
    public void IsInRole_AdminUserCheckingAdmin_ReturnsTrue()
    {
        var user = CreateUserWithGroups(AdminGroupId);
        var result = _roleService.IsInRole(user, "Inventory-Admin");
        result.Should().BeTrue();
    }

    [Fact]
    public void IsInRole_StaffUserCheckingAdmin_ReturnsFalse()
    {
        // Staff корисник НЕ смее да биде Admin
        var user = CreateUserWithGroups(StaffGroupId);
        var result = _roleService.IsInRole(user, "Inventory-Admin");
        result.Should().BeFalse();
    }

    [Fact]
    public void GetUserObjectId_ValidToken_ReturnsObjectId()
    {
        var user = CreateUserWithGroups(AdminGroupId);
        var objectId = _roleService.GetUserObjectId(user);
        objectId.Should().Be("test-user-oid-123");
    }
}