var builder = WebApplication.CreateBuilder(args);

// Add Controllers & Swagger OpenAPI services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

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

// Enable Swagger UI in Development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "FixMyArea API v1");
        c.RoutePrefix = "swagger";
    });
}

app.UseHttpsRedirection();
app.UseStaticFiles(); // Serves wwwroot files (e.g., wwwroot/uploads)
app.UseCors("AllowNextJsFrontend");

app.MapControllers();

// Diagnostic Test Endpoint
app.MapGet("/api/test", () =>
{
    return Results.Ok(new
    {
        message = "FixMyArea Backend Web API is Running!",
        status = "Success",
        project = "FixMyArea",
        phase = "Phase 1 - Project Setup & Architecture",
        timestamp = DateTime.UtcNow
    });
});

app.Run();
