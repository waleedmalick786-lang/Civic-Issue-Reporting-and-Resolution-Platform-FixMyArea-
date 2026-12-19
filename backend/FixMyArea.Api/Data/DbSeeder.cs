using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Models.Issue;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Data;

public static class DbSeeder
{
    public static async Task SeedRolesAndAdminAsync(IServiceProvider serviceProvider, IConfiguration configuration)
    {
        var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var dbContext = serviceProvider.GetRequiredService<ApplicationDbContext>();

        string[] roles = { "Citizen", "DepartmentOfficer", "FieldWorker", "SuperAdmin" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // Seed Default Categories if empty
        if (!await dbContext.IssueCategories.AnyAsync())
        {
            var categories = new[]
            {
                new IssueCategory { Name = "Roads & Potholes", Description = "Damaged roads, potholes, broken sidewalks", IconName = "Construction", Color = "#1E293B" },
                new IssueCategory { Name = "Garbage & Waste", Description = "Uncollected garbage, illegal dumping, waste overflowing", IconName = "Trash2", Color = "#334155" },
                new IssueCategory { Name = "Street Lighting", Description = "Broken streetlights, unlit dark spots", IconName = "Lightbulb", Color = "#475569" },
                new IssueCategory { Name = "Water & Drainage", Description = "Pipeline leakages, clogged drains, sewage overflows", IconName = "Droplets", Color = "#1F2937" },
                new IssueCategory { Name = "Public Infrastructure", Description = "Damaged benches, bus stops, traffic signals", IconName = "Building2", Color = "#374151" },
                new IssueCategory { Name = "Parks & Trees", Description = "Fallen trees, overgrown foliage, damaged park equipment", IconName = "Trees", Color = "#4B5563" }
            };

            await dbContext.IssueCategories.AddRangeAsync(categories);
            await dbContext.SaveChangesAsync();
        }

        // Read SuperAdmin configuration securely from Environment / Configuration / User Secrets
        var adminEmail = configuration["SuperAdminSeed:Email"] ?? "admin@fixmyarea.com";
        var adminPassword = Environment.GetEnvironmentVariable("SUPERADMIN_SEED_PASSWORD") 
            ?? configuration["SuperAdminSeed:Password"];

        if (string.IsNullOrWhiteSpace(adminPassword) ||
            adminPassword.StartsWith("YOUR_", StringComparison.OrdinalIgnoreCase))
        {
            throw new InvalidOperationException("SuperAdmin seed password is not securely configured in Environment variables or User Secrets.");
        }

        var existingAdmin = await userManager.FindByEmailAsync(adminEmail);

        if (existingAdmin == null)
        {
            var adminUser = new ApplicationUser
            {
                UserName = adminEmail,
                Email = adminEmail,
                FullName = "Eleanor Vance (Super Admin)",
                PhoneNumber = "+1 (555) 999-0000",
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            var createResult = await userManager.CreateAsync(adminUser, adminPassword);
            if (createResult.Succeeded)
            {
                await userManager.AddToRoleAsync(adminUser, "SuperAdmin");
            }
        }
        else
        {
            // Ensure existing user has SuperAdmin role
            if (!await userManager.IsInRoleAsync(existingAdmin, "SuperAdmin"))
            {
                await userManager.AddToRoleAsync(existingAdmin, "SuperAdmin");
            }

            // Password rotation: verify or reset password to latest configured key
            var passwordValid = await userManager.CheckPasswordAsync(existingAdmin, adminPassword);
            if (!passwordValid)
            {
                var resetToken = await userManager.GeneratePasswordResetTokenAsync(existingAdmin);
                await userManager.ResetPasswordAsync(existingAdmin, resetToken, adminPassword);
            }
        }
    }
}
