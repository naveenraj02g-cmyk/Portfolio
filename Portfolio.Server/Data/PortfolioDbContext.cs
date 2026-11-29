using Microsoft.EntityFrameworkCore;
using Portfolio.Server.Models;

namespace Portfolio.Server.Data;

public sealed class PortfolioDbContext(DbContextOptions<PortfolioDbContext> options) : DbContext(options)
{
    public DbSet<PortfolioProfile> PortfolioProfiles => Set<PortfolioProfile>();
    public DbSet<PortfolioSkill> PortfolioSkills => Set<PortfolioSkill>();
    public DbSet<PortfolioProject> PortfolioProjects => Set<PortfolioProject>();
    public DbSet<PortfolioExperience> PortfolioExperiences => Set<PortfolioExperience>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<PortfolioProfile>(entity =>
        {
            entity.Property(profile => profile.FullName).HasMaxLength(120).IsRequired();
            entity.Property(profile => profile.RoleTitle).HasMaxLength(160).IsRequired();
            entity.Property(profile => profile.Location).HasMaxLength(120).IsRequired();
            entity.Property(profile => profile.Summary).HasMaxLength(1200).IsRequired();
            entity.Property(profile => profile.Email).HasMaxLength(254).IsRequired();
            entity.Property(profile => profile.Phone).HasMaxLength(32).IsRequired();
            entity.HasMany(profile => profile.Skills).WithOne().HasForeignKey(skill => skill.PortfolioProfileId).OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(profile => profile.Projects).WithOne().HasForeignKey(project => project.PortfolioProfileId).OnDelete(DeleteBehavior.Cascade);
            entity.HasMany(profile => profile.Experience).WithOne().HasForeignKey(experience => experience.PortfolioProfileId).OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<PortfolioSkill>().Property(skill => skill.Name).HasMaxLength(80).IsRequired();
        modelBuilder.Entity<PortfolioProject>(entity =>
        {
            entity.Property(project => project.Title).HasMaxLength(160).IsRequired();
            entity.Property(project => project.Category).HasMaxLength(120).IsRequired();
            entity.Property(project => project.Summary).HasMaxLength(1200).IsRequired();
            entity.Property(project => project.MetricValue).HasMaxLength(80).IsRequired();
            entity.Property(project => project.MetricLabel).HasMaxLength(160).IsRequired();
        });
        modelBuilder.Entity<PortfolioExperience>(entity =>
        {
            entity.Property(experience => experience.Company).HasMaxLength(160).IsRequired();
            entity.Property(experience => experience.JobTitle).HasMaxLength(160).IsRequired();
            entity.Property(experience => experience.Period).HasMaxLength(80).IsRequired();
            entity.Property(experience => experience.Summary).HasMaxLength(2000).IsRequired();
        });
    }
}
