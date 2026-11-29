namespace Portfolio.Server.Models;

public sealed class PortfolioProfile
{
    public int Id { get; set; }
    public required string FullName { get; set; }
    public required string RoleTitle { get; set; }
    public required string Location { get; set; }
    public required string Summary { get; set; }
    public required string Email { get; set; }
    public required string Phone { get; set; }
    public int TotalExperienceYears { get; set; }
    public int EnterpriseApplicationsMaintained { get; set; }
    public List<PortfolioSkill> Skills { get; set; } = [];
    public List<PortfolioProject> Projects { get; set; } = [];
    public List<PortfolioExperience> Experience { get; set; } = [];
}

public sealed class PortfolioSkill
{
    public int Id { get; set; }
    public int PortfolioProfileId { get; set; }
    public required string Name { get; set; }
    public int SortOrder { get; set; }
}

public sealed class PortfolioProject
{
    public int Id { get; set; }
    public int PortfolioProfileId { get; set; }
    public required string Title { get; set; }
    public required string Category { get; set; }
    public required string Summary { get; set; }
    public required string MetricValue { get; set; }
    public required string MetricLabel { get; set; }
    public int SortOrder { get; set; }
}

public sealed class PortfolioExperience
{
    public int Id { get; set; }
    public int PortfolioProfileId { get; set; }
    public required string Company { get; set; }
    public required string JobTitle { get; set; }
    public required string Period { get; set; }
    public required string Summary { get; set; }
    public int SortOrder { get; set; }
}
