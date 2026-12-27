using CRM.Domain.Entities;
using CRM.Domain.Enums;
using BCrypt.Net;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace CRM.Infrastructure.Data.Seeding;

public static class AdminSeed
{
    public static async Task SeedAdminAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var adminUsername = "admin";
        var adminEmail = "admin@crm.local";
        var adminPassword = "Admin123!";

        var existing = await db.Users
            .FirstOrDefaultAsync(u => u.Username == adminUsername || u.Email == adminEmail);

        if (existing != null) return;

        var admin = new User
        {
            Username = adminUsername,
            Email = adminEmail,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(adminPassword),
            Role = UserRole.Admin,
            IsActive = true
        };

        db.Users.Add(admin);
        await db.SaveChangesAsync();
    }
}
