using Microsoft.EntityFrameworkCore;
using Portfolio.Server.Data;

var builder = WebApplication.CreateBuilder(args);

var portfolioConnectionString = builder.Configuration.GetConnectionString("PortfolioDatabase");
if (string.IsNullOrWhiteSpace(portfolioConnectionString))
{
    throw new InvalidOperationException("Configure the ConnectionStrings:PortfolioDatabase setting before starting the application.");
}

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
if (allowedOrigins.Length == 0)
{
    throw new InvalidOperationException("Configure at least one Cors:AllowedOrigins entry before starting the application.");
}

builder.Services.AddDbContext<PortfolioDbContext>(options =>
    options.UseSqlServer(portfolioConnectionString, sql => sql.EnableRetryOnFailure()));
builder.Services.AddCors(options => options.AddPolicy("PortfolioSite", policy =>
    policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));
builder.Services.AddScoped<PortfolioDataInitializer>();
builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
    if (app.Environment.IsDevelopment())
    {
        await database.Database.EnsureCreatedAsync();
    }
    else
    {
        await database.Database.MigrateAsync();
    }

    await scope.ServiceProvider.GetRequiredService<PortfolioDataInitializer>().InitializeAsync();
}

app.UseDefaultFiles();
app.MapStaticAssets();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors("PortfolioSite");
app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
