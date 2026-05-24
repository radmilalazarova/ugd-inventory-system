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
        // Citaj ja ulogata od ClaimTypes.Role (JWT token)
        var role = user.FindFirst(ClaimTypes.Role)?.Value;

        return role switch
        {
            "Administrator" => "Inventory-Admin",
            "Referent" => "Inventory-Staff",
            "Commission" => "Inventory-Commission",
            "Manager" => "Inventory-Manager",
            "Employee" => "Inventory-Employee",
            _ => "Inventory-Employee"
        };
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