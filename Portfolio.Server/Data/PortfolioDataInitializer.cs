using Microsoft.EntityFrameworkCore;
using Portfolio.Server.Models;

namespace Portfolio.Server.Data;

public sealed class PortfolioDataInitializer(PortfolioDbContext database)
{
    public async Task InitializeAsync(CancellationToken cancellationToken = default)
    {
        if (await database.PortfolioProfiles.AnyAsync(cancellationToken))
        {
            return;
        }

        database.PortfolioProfiles.Add(new PortfolioProfile
        {
            FullName = "Naveenraj G",
            RoleTitle = "Full-Stack Developer",
            Location = "Chennai, India",
            Summary = "Full-stack developer with 4+ years of experience building enterprise applications and REST APIs with C#/.NET and SQL Server.",
            Email = "naveenraj.02g@gmail.com",
            Phone = "+919840012267",
            TotalExperienceYears = 4,
            EnterpriseApplicationsMaintained = 28,
            Skills =
            [
                new() { Name = "C# / .NET", SortOrder = 1 },
                new() { Name = "Angular", SortOrder = 2 },
                new() { Name = "SQL Server", SortOrder = 3 },
                new() { Name = "REST APIs", SortOrder = 4 },
                new() { Name = "Azure", SortOrder = 5 },
                new() { Name = "Entity Framework Core", SortOrder = 6 },
                new() { Name = "JavaScript", SortOrder = 7 },
                new() { Name = "Git / GitHub", SortOrder = 8 }
            ],
            Projects =
            [
                new()
                {
                    Title = "Payroll Integration Pipelines",
                    Category = "Payroll / Integration Automation",
                    Summary = "Built and maintained C#/.NET payroll integrations with Entity Framework Core and Dapper across more than 25 enterprise client systems. Automated reconciliation and reporting workflows.",
                    MetricValue = "~40 hours",
                    MetricLabel = "of manual work saved each week",
                    SortOrder = 1
                },
                new()
                {
                    Title = "Client Onboarding Sandbox",
                    Category = "ASP.NET Core / REST APIs",
                    Summary = "Developed sandbox APIs for client onboarding, helping integration teams validate their implementations sooner.",
                    MetricValue = "20 → 10 days",
                    MetricLabel = "integration testing turnaround",
                    SortOrder = 2
                },
                new()
                {
                    Title = "Enterprise Modernization",
                    Category = ".NET Framework → .NET Core / .NET 6",
                    Summary = "Migrated legacy enterprise applications to modern .NET platforms and reusable modular services.",
                    MetricValue = "8+",
                    MetricLabel = "enterprise applications modernized",
                    SortOrder = 3
                }
            ],
            Experience =
            [
                new()
                {
                    Company = "TeamLease RegTech",
                    JobTitle = "Associate Software Developer",
                    Period = "Aug 2025 — Present",
                    Summary = "Develop payroll integrations with C#/.NET, EF Core and Dapper across 25+ client systems. Automated reconciliation and reporting to save around 40 hours each week, improved batch processing by 40%, and built ASP.NET Core onboarding APIs that halved integration testing turnaround.",
                    SortOrder = 1
                },
                new()
                {
                    Company = "Cognizant Technology Solutions",
                    JobTitle = "Junior Software Engineer",
                    Period = "Dec 2022 — Jul 2025",
                    Summary = "Maintained 28 enterprise applications across 8 client accounts and built 100+ REST APIs for Angular, React and third-party consumers. Modernized 8+ .NET applications, reduced high-traffic query response time from 200ms to 110ms, and supported production releases with structured root-cause analysis.",
                    SortOrder = 2
                }
            ]
        });

        await database.SaveChangesAsync(cancellationToken);
    }
}
