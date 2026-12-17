using Microsoft.AspNetCore.Identity;
using FixMyArea.Api.Models.User;

namespace FixMyArea.Api.Data;

public static class DbSeeder
{
    public static async Task SeedRolesAndAdminAsync(IServiceProvider serviceProvider, IConfiguration configuration)
    {
        var roleManager = serviceProvider.GetRequiredService<RoleManager<IdentityRole>>();
        var userManager = serviceProvider.GetRequiredService<UserManager<ApplicationUser>>();

        string[] roles = { "Citizen", "DepartmentOfficer", "FieldWorker", "SuperAdmin" };

        foreach (var role in roles)
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        // Read SuperAdmin configuration securely from Environment / Configuration
        var adminEmail = configuration["SuperAdminSeed:Email"] ?? "admin@fixmyarea.com";
        var adminPassword = configuration["SuperAdminSeed:Password"] ?? "SuperAdmin_SecureKey_2026!#";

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
            // Ensure existing user is in SuperAdmin role
            if (!await userManager.IsInRoleAsync(existingAdmin, "SuperAdmin"))
            {
                await userManager.AddToRoleAsync(existingAdmin, "SuperAdmin");
            }

            // Update password if current check fails
            var passwordValid = await userManager.CheckPasswordAsync(existingAdmin, adminPassword);
            if (!passwordValid)
            {
                var resetToken = await userManager.GeneratePasswordResetTokenAsync(existingAdmin);
                await userManager.ResetPasswordAsync(existingAdmin, resetToken, adminPassword);
            }
        }
    }
}
