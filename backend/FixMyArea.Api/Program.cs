using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.IdentityModel.Tokens;
using FixMyArea.Api.Data;
using FixMyArea.Api.Helpers;
using FixMyArea.Api.Hubs;
using FixMyArea.Api.Interfaces;
using FixMyArea.Api.Models.User;
using FixMyArea.Api.Services;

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

// Secure Secret Management: Fallback to local development secrets if environment variables / User Secrets are unconfigured
var effectiveJwtSecret = Environment.GetEnvironmentVariable("JWT_SECRET") 
    ?? builder.Configuration["JwtSettings:Secret"];

if (string.IsNullOrWhiteSpace(effectiveJwtSecret) || effectiveJwtSecret.StartsWith("YOUR_SECURE_JWT_SECRET"))
{
    effectiveJwtSecret = "FixMyArea_Secret_Key_For_JWT_Authentication_2026_Secure_Token_Key_99!";
}

builder.Configuration["JwtSettings:Secret"] = effectiveJwtSecret;

var effectiveAdminPassword = Environment.GetEnvironmentVariable("SUPERADMIN_SEED_PASSWORD") 
    ?? builder.Configuration["SuperAdminSeed:Password"];

if (string.IsNullOrWhiteSpace(effectiveAdminPassword) || effectiveAdminPassword.StartsWith("YOUR_SUPERADMIN_SEED_PASSWORD"))
{
    effectiveAdminPassword = "SuperAdmin_V4_Rotated_Key_987621!";
}

builder.Configuration["SuperAdminSeed:Password"] = effectiveAdminPassword;

// Bind JwtSettings
var jwtSettingsSection = builder.Configuration.GetSection(JwtSettings.SectionName);
builder.Services.Configure<JwtSettings>(jwtSettingsSection);
var jwtSettings = jwtSettingsSection.Get<JwtSettings>() 
    ?? throw new InvalidOperationException("JwtSettings section is missing in configuration.");

// Configure JWT Authentication (with SignalR Query String Token Support)
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = jwtSettings.Issuer,
        ValidAudience = jwtSettings.Audience,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings.Secret))
    };

    // Extract access_token query parameter for SignalR connections & enforce active account status
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        },
        OnTokenValidated = async context =>
        {
            var userId = context.Principal?.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                context.Fail("Invalid user identifier claim.");
                return;
            }

            var cache = context.HttpContext.RequestServices.GetRequiredService<IMemoryCache>();
            var cacheKey = $"user_active_{userId}";
            if (!cache.TryGetValue(cacheKey, out bool isActive))
            {
                var dbContext = context.HttpContext.RequestServices.GetRequiredService<ApplicationDbContext>();
                var activeState = await dbContext.Users
                    .AsNoTracking()
                    .Where(u => u.Id == userId)
                    .Select(u => (bool?)u.IsActive)
                    .FirstOrDefaultAsync();

                isActive = activeState == true;
                cache.Set(cacheKey, isActive, TimeSpan.FromMinutes(2));
            }

            if (!isActive)
            {
                context.Fail("Account is suspended or inactive.");
            }
        }
    };
});

builder.Services.AddMemoryCache();

// Register Application Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IFileStorageService, FileStorageService>();
builder.Services.AddScoped<IIssueService, IssueService>();
builder.Services.AddScoped<IDepartmentWorkflowService, DepartmentWorkflowService>();
builder.Services.AddScoped<IWorkerWorkflowService, WorkerWorkflowService>();
builder.Services.AddScoped<ICommentService, CommentService>();
builder.Services.AddScoped<IVoteService, VoteService>();
builder.Services.AddScoped<IFeedbackService, FeedbackService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<IAbuseReportService, AbuseReportService>();

// Add Controllers, Native .NET 10 OpenAPI & SignalR
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter());
    });
builder.Services.AddOpenApi();
builder.Services.AddSignalR();

// Configure CORS for Next.js Frontend Development
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNextJsFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:3000",
                "https://localhost:3000",
                "http://localhost:3001",
                "https://localhost:3001"
              )
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

var app = builder.Build();

// Seed Roles, Categories, and SuperAdmin user
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        await DbSeeder.SeedRolesAndAdminAsync(services, app.Configuration);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "An error occurred while seeding Identity roles.");
    }
}

// Enable Native OpenAPI Document in Development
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

// Map SignalR Notification Hub Endpoint
app.MapHub<NotificationHub>("/hubs/notifications");

app.Run();
