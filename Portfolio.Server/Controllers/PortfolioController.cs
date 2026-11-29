using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Portfolio.Server.Data;

namespace Portfolio.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public sealed class PortfolioController(PortfolioDbContext database) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<PortfolioDetailsResponse>> Get(CancellationToken cancellationToken)
    {
        var profile = await database.PortfolioProfiles
            .AsNoTracking()
            .Include(item => item.Skills)
            .Include(item => item.Projects)
            .Include(item => item.Experience)
            .SingleOrDefaultAsync(item => item.Id == 1, cancellationToken);

        if (profile is null)
        {
            return NotFound("Portfolio profile has not been configured.");
        }

        return Ok(new PortfolioDetailsResponse(
            profile.FullName,
            profile.RoleTitle,
            profile.Location,
            profile.Summary,
            profile.Email,
            profile.Phone,
            profile.TotalExperienceYears,
            profile.EnterpriseApplicationsMaintained,
            profile.Skills.OrderBy(skill => skill.SortOrder).Select(skill => skill.Name).ToArray(),
            profile.Projects.OrderBy(project => project.SortOrder).Select(project => new PortfolioProjectResponse(
                project.Title,
                project.Category,
                project.Summary,
                project.MetricValue,
                project.MetricLabel)).ToArray(),
            profile.Experience.OrderBy(experience => experience.SortOrder).Select(experience => new PortfolioExperienceResponse(
                experience.Company,
                experience.JobTitle,
                experience.Period,
                experience.Summary)).ToArray()));
    }
}

public sealed record PortfolioDetailsResponse(
    string FullName,
    string RoleTitle,
    string Location,
    string Summary,
    string Email,
    string Phone,
    int TotalExperienceYears,
    int EnterpriseApplicationsMaintained,
    IReadOnlyList<string> Skills,
    IReadOnlyList<PortfolioProjectResponse> Projects,
    IReadOnlyList<PortfolioExperienceResponse> Experience);

public sealed record PortfolioProjectResponse(
    string Title,
    string Category,
    string Summary,
    string MetricValue,
    string MetricLabel);

public sealed record PortfolioExperienceResponse(
    string Company,
    string JobTitle,
    string Period,
    string Summary);
