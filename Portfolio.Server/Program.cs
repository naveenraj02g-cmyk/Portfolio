using Microsoft.EntityFrameworkCore;
using Portfolio.Server.Data;

var builder = WebApplication.CreateBuilder(args);

var portfolioConnectionString = builder.Configuration.GetConnectionString("PortfolioDatabase");
if (string.IsNullOrWhiteSpace(portfolioConnectionString))
{
    throw new InvalidOperationException("Configure the ConnectionStrings:PortfolioDatabase setting before starting the application.");
}

builder.Services.AddDbContext<PortfolioDbContext>(options => options.UseSqlServer(portfolioConnectionString));
builder.Services.AddScoped<PortfolioDataInitializer>();
builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

await using (var scope = app.Services.CreateAsyncScope())
{
    var database = scope.ServiceProvider.GetRequiredService<PortfolioDbContext>();
    await database.Database.EnsureCreatedAsync();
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

app.UseAuthorization();

app.MapControllers();

app.MapFallbackToFile("/index.html");

app.Run();
