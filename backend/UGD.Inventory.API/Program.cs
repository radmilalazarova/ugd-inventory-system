using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Web;
using Microsoft.OpenApi.Models;
using Serilog;
using UGD.Inventory.API.Services;
using UGD.Inventory.Infrastructure.Data;
using UGD.Inventory.API.Hubs;
using FirebaseAdmin;
using Google.Apis.Auth.OAuth2;

// ─── Serilog логирање ───────────────────────────────────────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    .WriteTo.File("logs/ugd-inventory-.log", rollingInterval: RollingInterval.Day)
    .CreateLogger();

var builder = WebApplication.CreateBuilder(args);
builder.Host.UseSerilog();

// ─── Firebase Admin SDK ──────────────────────────────────────────
#pragma warning disable CS0618
FirebaseApp.Create(new AppOptions
{
    Credential = GoogleCredential.FromFile("firebase-adminsdk.json")
});
#pragma warning restore CS0618

// ─── Azure AD автентикација ─────────────────────────────────────
builder.Services.AddMicrosoftIdentityWebApiAuthentication(builder.Configuration);

// ─── Notification Service ────────────────────────────────────────
builder.Services.AddScoped<INotificationService, NotificationService>();

// ─── Report Service ──────────────────────────────────────────────
builder.Services.AddScoped<IReportService, ReportService>();

// ─── CORS (дозволи React апликацијата да прави барања) ──────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>()
                ?? ["http://localhost:5173"])
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// ─── QR Code Service ─────────────────────────────────────────────
builder.Services.AddScoped<IQrCodeService, QrCodeService>();

// ─── SignalR ─────────────────────────────────────────────────────
builder.Services.AddSignalR();

// ─── Controllers ────────────────────────────────────────────────
builder.Services.AddControllers();
// ─── Entity Framework / Baza ────────────────────────────────────
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection"),
        sqlOptions => sqlOptions.MigrationsAssembly("UGD.Inventory.Infrastructure")
    ));

// ─── Swagger со Azure AD поддршка ───────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "УГД Инвентар API",
        Version = "v1",
        Description = "API за систем за управување со инвентар — Универзитет Гоце Делчев"
    });

    // Додај Bearer token поле во Swagger UI
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Внеси JWT токен: Bearer {токен}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.ApiKey,
        Scheme = "Bearer"
    });

    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ─── RBAC Сервиси ────────────────────────────────────────────────
// Регистрирај ги сервисите за dependency injection
// Scoped = нов инстанца за секој HTTP request
builder.Services.AddScoped<IRoleService, RoleService>();
builder.Services.AddScoped<IEmployeeSyncService, EmployeeSyncService>();

var app = builder.Build();

// ─── Middleware pipeline ─────────────────────────────────────────
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "УГД Инвентар API v1");
        c.RoutePrefix = string.Empty; // Swagger на главната страница
    });
}

app.UseHttpsRedirection();
// Безбедносни HTTP headers
app.Use(async (context, next) =>
{
    // Спречи clickjacking напади
    context.Response.Headers.Append(
        "X-Frame-Options", "DENY");

    // Спречи MIME type sniffing
    context.Response.Headers.Append(
        "X-Content-Type-Options", "nosniff");

    // Строга HTTPS политика
    context.Response.Headers.Append(
        "Strict-Transport-Security",
        "max-age=31536000; includeSubDomains");

    await next();
});
app.UseCors("AllowFrontend");
app.UseAuthentication();  // Прво автентикација
app.UseAuthorization();   // Потоа авторизација
app.MapControllers();
// ─── SignalR Hub endpoint ────────────────────────────────────────
app.MapHub<CensusHub>("/hubs/census");

Log.Information("УГД Инвентар API стартува...");
app.Run();