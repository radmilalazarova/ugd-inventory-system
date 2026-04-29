// UGD.Inventory.API/Services/RoleService.cs
// Овој сервис ја чита улогата на корисникот од Azure AD JWT токенот
// Azure AD ги праќа групите како "groups" claim во токенот

using System.Security.Claims;

namespace UGD.Inventory.API.Services;

public interface IRoleService
{
    // Врати ја улогата на корисникот од неговиот токен
    string GetUserRole(ClaimsPrincipal user);

    // Провери дали корисникот има одредена улога
    bool IsInRole(ClaimsPrincipal user, string role);

    // Врати го Azure AD Object ID на корисникот
    string GetUserObjectId(ClaimsPrincipal user);
}

public class RoleService : IRoleService
{
    private readonly IConfiguration _configuration;

    // IConfiguration ни дава пристап до appsettings.json
    public RoleService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public string GetUserRole(ClaimsPrincipal user)
    {
        // Земи ги сите "groups" claims од токенот
        // Azure AD ги праќа групите како листа на Object IDs
        var userGroups = user.Claims
            .Where(c => c.Type == "groups")
            .Select(c => c.Value)
            .ToList();

        // Читај ги Group Object IDs од appsettings.json
        var adminGroupId = _configuration["AzureAdGroups:Admin"];
        var staffGroupId = _configuration["AzureAdGroups:Staff"];
        var commissionGroupId = _configuration["AzureAdGroups:Commission"];
        var managerGroupId = _configuration["AzureAdGroups:Manager"];

        // Провери по приоритет — Admin прв, потоа останатите
        // Корисникот може да биде во повеќе групи, земаме највисока улога
        if (adminGroupId != null && userGroups.Contains(adminGroupId))
            return "Inventory-Admin";

        if (staffGroupId != null && userGroups.Contains(staffGroupId))
            return "Inventory-Staff";

        if (commissionGroupId != null && userGroups.Contains(commissionGroupId))
            return "Inventory-Commission";

        if (managerGroupId != null && userGroups.Contains(managerGroupId))
            return "Inventory-Manager";

        // Ако не е во ниту една специјална група — обичен вработен
        return "Inventory-Employee";
    }

    public bool IsInRole(ClaimsPrincipal user, string role)
    {
        return GetUserRole(user) == role;
    }

    public string GetUserObjectId(ClaimsPrincipal user)
    {
        // "oid" claim е уникатниот Azure AD идентификатор на корисникот
        // Го користиме за да го поврземе со Employee табелата
        return user.FindFirst("oid")?.Value
            ?? user.FindFirst("http://schemas.microsoft.com/identity/claims/objectidentifier")?.Value
            ?? string.Empty;
    }
}