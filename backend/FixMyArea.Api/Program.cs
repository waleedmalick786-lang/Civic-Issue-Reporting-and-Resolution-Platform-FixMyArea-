using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using FixMyArea.Api.Data;
using FixMyArea.Api.Models.User;

var builder = WebApplication.CreateBuilder(args);

// Register ApplicationDbContext with SQL Server
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection") 
    ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");

builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(connectionString));

// Register ASP.NET Core Identity
builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.Password.RequireDigit = true;
    options.Password.RequireLowercase = true;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequiredLength = 6;
    options.User.RequireUniqueEmail = true;
})
.AddEntityFrameworkStores<ApplicationDbContext>()
.AddDefaultTokenProviders();

// Add Controllers & Native .NET 10 OpenAPI
builder.Services.AddControllers();
builder.Services.AddOpenApi();

// Configure CORS for Next.js Frontend Development
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNextJsFrontend", policy =>
    {
        policy.WithOrigins("http://localhost:3000", "https://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Enable OpenAPI Endpoint in Development
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseStaticFiles(); // Serves wwwroot files (e.g., wwwroot/uploads)
app.UseCors("AllowNextJsFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Diagnostic Test Endpoint
app.MapGet("/api/test", () =>
{
    return Results.Ok(new
    {
        message = "FixMyArea Backend Web API is Running!",
        status = "Success",
        project = "FixMyArea",
        phase = "Phase 2 - Database Design & Entities",
        timestamp = DateTime.UtcNow
    });
});

app.Run();
