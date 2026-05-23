// UGD.Inventory.Infrastructure/Data/DbSeeder.cs
// Внесува почетни податоци во базата при прво стартување
// Еден корисник за секоја улога за тестирање

using Microsoft.EntityFrameworkCore;
using UGD.Inventory.Core.Entities;
using BCrypt.Net;
using Serilog;

namespace UGD.Inventory.Infrastructure.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext context)
    {
        // Ако веќе има корисници — не додавај повторно
        if (await context.Employees.AnyAsync()) return;

        var employees = new List<Employee>
        {
            new()
            {
                Username = "admin",
                // BCrypt hash на лозинката "admin123"
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("admin123"),
                FirstName = "Администратор",
                LastName = "УГД",
                Email = "admin@ugd.edu.mk",
                Department = "ИТ Оддел",
                Role = UserRole.Administrator,
                IsActive = true,
                AzureAdObjectId = "local-admin",
            },
            new()
            {
                Username = "referent",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("referent123"),
                FirstName = "Марко",
                LastName = "Марковски",
                Email = "marko@ugd.edu.mk",
                Department = "Стопанска служба",
                Role = UserRole.Referent,
                IsActive = true,
                AzureAdObjectId = "local-referent",
            },
            new()
            {
                Username = "komisija",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("komisija123"),
                FirstName = "Ана",
                LastName = "Анаска",
                Email = "ana@ugd.edu.mk",
                Department = "Деканат",
                Role = UserRole.Commission,
                IsActive = true,
                AzureAdObjectId = "local-commission",
            },
            new()
            {
                Username = "manager",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("manager123"),
                FirstName = "Петар",
                LastName = "Петровски",
                Email = "petar@ugd.edu.mk",
                Department = "Деканат",
                Role = UserRole.Manager,
                IsActive = true,
                AzureAdObjectId = "local-manager",
            },
            new()
            {
                Username = "vraboten",
                PasswordHash = BCrypt.Net.BCrypt.HashPassword("vraboten123"),
                FirstName = "Сара",
                LastName = "Сарска",
                Email = "sara@ugd.edu.mk",
                Department = "Библиотека",
                Role = UserRole.Employee,
                IsActive = true,
                AzureAdObjectId = "local-employee",
            },
        };

        // Seed за категории
        if (!await context.Categories.AnyAsync())
        {
            context.Categories.AddRange(
                new Category { Name = "ИТ Опрема" },
                new Category { Name = "Канцелариски мебел" },
                new Category { Name = "Аудиовизуелна опрема" },
                new Category { Name = "Лабораториска опрема" },
                new Category { Name = "Возила" },
                new Category { Name = "Останато" }
            );
        }

        // Seed за локации
        if (!await context.Locations.AnyAsync())
        {
            context.Locations.AddRange(
                new Location { Building = "Зграда А", Floor = "1", Room = "Кабинет 101" },
                new Location { Building = "Зграда А", Floor = "1", Room = "Кабинет 102" },
                new Location { Building = "Зграда А", Floor = "2", Room = "Sala 201" },
                new Location { Building = "Зграда Б", Floor = "0", Room = "Магацин" },
                new Location { Building = "Зграда Б", Floor = "1", Room = "Лабораторија 101" },
                new Location { Building = "Зграда В", Floor = "3", Room = "Деканат" }
            );
        }

        context.Employees.AddRange(employees);
        await context.SaveChangesAsync();

        Log.Information("База seedирана со почетни податоци.");
    }
}