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

static string ResolveRequiredSecret(
    IConfiguration configuration,
    string envVarName,
    string configKey,
    string failureMessage)
{
    var value = Environment.GetEnvironmentVariable(envVarName);
    if (string.IsNullOrWhiteSpace(value))
    {
        value = configuration[configKey];
    }

    if (string.IsNullOrWhiteSpace(value) ||
        value.StartsWith("YOUR_", StringComparison.OrdinalIgnoreCase))
    {
        throw new InvalidOperationException(failureMessage);
    }

    return value;
}

static string[] ResolveCorsAllowedOrigins(IConfiguration configuration, IHostEnvironment environment)
{
    var origins = new List<string>();

    var envOrigins = Environment.GetEnvironmentVariable("CORS_ALLOWED_ORIGINS");
    if (!string.IsNullOrWhiteSpace(envOrigins))
    {
        origins.AddRange(envOrigins.Split(new[] { ',', ';' }, StringSplitOptions.RemoveEmptyEntries));
    }

    var frontendUrl = Environment.GetEnvironmentVariable("FRONTEND_URL") ?? configuration["FrontendUrl"];
    if (!string.IsNullOrWhiteSpace(frontendUrl))
    {
        origins.Add(frontendUrl);
    }

    var configuredOrigins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
    if (configuredOrigins != null && configuredOrigins.Length > 0)
    {
        origins.AddRange(configuredOrigins);
    }

    var normalizedOrigins = origins
        .Select(o => o.Trim().TrimEnd('/'))
        .Where(o => !string.IsNullOrWhiteSpace(o))
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();

    if (normalizedOrigins.Length == 0)
    {
        if (environment.IsDevelopment())
        {
            return new[]
            {
                "http://localhost:3000",
                "https://localhost:3000",
                "http://localhost:3001",
                "https://localhost:3001"
            };
        }

        throw new InvalidOperationException(
            "Startup failed: CORS allowed origins are not configured for production. Set 'CORS_ALLOWED_ORIGINS', 'FRONTEND_URL', or 'Cors:AllowedOrigins'.");
    }

    return normalizedOrigins;
}

// Resolve and validate SQL Server connection string from environment or configuration
var connectionString = Environment.GetEnvironmentVariable("DATABASE_CONNECTION_STRING");
if (string.IsNullOrWhiteSpace(connectionString))
{
    connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
}

if (string.IsNullOrWhiteSpace(connectionString) ||
    connectionString.StartsWith("YOUR_", StringComparison.OrdinalIgnoreCase))
{
    throw new InvalidOperationException(
        "Startup failed: Connection string 'ConnectionStrings:DefaultConnection' is not configured. Supply it via 'ConnectionStrings__DefaultConnection' or 'DATABASE_CONNECTION_STRING'.");
}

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

// Secure Secret Management: Require JWT signing key and SuperAdmin seed password from env vars or User Secrets (never hardcode secrets)
var effectiveJwtSecret = ResolveRequiredSecret(
    builder.Configuration,
    "JWT_SECRET",
    "JwtSettings:Secret",
    "Startup failed: JWT signing secret is missing or invalid. Configure 'JWT_SECRET' or 'JwtSettings__Secret' (User Secrets in Development).");

if (Encoding.UTF8.GetByteCount(effectiveJwtSecret) < 32)
{
    throw new InvalidOperationException(
        "Startup failed: JWT signing secret must be at least 32 bytes long for HS256.");
}

builder.Configuration["JwtSettings:Secret"] = effectiveJwtSecret;

var effectiveAdminPassword = ResolveRequiredSecret(
    builder.Configuration,
    "SUPERADMIN_SEED_PASSWORD",
    "SuperAdminSeed:Password",
    "Startup failed: SuperAdmin seed password is missing or invalid. Configure 'SUPERADMIN_SEED_PASSWORD' or 'SuperAdminSeed__Password' (User Secrets in Development).");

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
builder.Services.AddScoped<ICategoryService, CategoryService>();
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

// Configure CORS from environment / configuration (strict allowlist in Production; localhost preserved in Development)
var corsAllowedOrigins = ResolveCorsAllowedOrigins(builder.Configuration, builder.Environment);

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowNextJsFrontend", policy =>
    {
        policy.WithOrigins(corsAllowedOrigins)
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
        if (ex is InvalidOperationException || !app.Environment.IsDevelopment())
        {
            throw;
        }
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
