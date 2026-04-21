using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace UGD.Inventory.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet("public")]
    [AllowAnonymous]
    public IActionResult PublicCheck()
    {
        return Ok(new
        {
            status = "OK",
            message = "УГД Инвентар API работи",
            timestamp = DateTime.UtcNow,
            environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")
        });
    }

    [HttpGet("secure")]
    [Authorize]
    public IActionResult SecureCheck()
    {
        var userId = User.FindFirst("oid")?.Value ?? "непознат";
        var userName = User.FindFirst("name")?.Value ?? "непознат";
        var userEmail = User.FindFirst("preferred_username")?.Value ?? "непознат";

        return Ok(new
        {
            status = "OK",
            message = "Автентикацијата работи!",
            user = new
            {
                id = userId,
                name = userName,
                email = userEmail
            },
            timestamp = DateTime.UtcNow
        });
    }
}