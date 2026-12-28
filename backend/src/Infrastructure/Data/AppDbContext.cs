using CRM.Application.Interfaces;
using CRM.Domain.Common;
using CRM.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using System.Reflection;

namespace CRM.Infrastructure.Data;

public class AppDbContext : DbContext, IAppDbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; } = null!;
    public DbSet<Department> Departments { get; set; } = null!;
    public DbSet<Permission> Permissions { get; set; } = null!;
    public DbSet<Province> Provinces { get; set; } = null!;
    public DbSet<OrganizationType> OrganizationTypes { get; set; } = null!;
    public DbSet<Organization> Organizations { get; set; } = null!;
    public DbSet<OrganizationAgent> OrganizationAgents { get; set; } = null!;
    public DbSet<CurrentSoftware> CurrentSoftwares { get; set; } = null!;
    public DbSet<LeadSource> LeadSources { get; set; } = null!;
    public DbSet<FollowUpResult> FollowUpResults { get; set; } = null!;
    public DbSet<LossReason> LossReasons { get; set; } = null!;
    public DbSet<CRMStatus> CRMStatuses { get; set; } = null!;
    public DbSet<CRMLead> CRMLeads { get; set; } = null!;
    public DbSet<CRMContact> CRMContacts { get; set; } = null!;
    public DbSet<CRMFollowUp> CRMFollowUps { get; set; } = null!;
    public DbSet<CRMDemoMeeting> CRMDemoMeetings { get; set; } = null!;
    public DbSet<CRMLeadAssignment> CRMLeadAssignments { get; set; } = null!;
    public DbSet<CRMStatusHistory> CRMStatusHistories { get; set; } = null!;
    public DbSet<Role> Roles { get; set; } = null!;

    public override int SaveChanges()
    {
        ApplyAuditing();
        return base.SaveChanges();
    }

    public override async Task<int> SaveChangesAsync(CancellationToken ct = default)
    {
        ApplyAuditing();
        return await base.SaveChangesAsync(ct);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // User
        modelBuilder.Entity<User>(entity =>
        {
            entity.HasIndex(u => u.Username).IsUnique();
            entity.HasIndex(u => u.Email).IsUnique();
            entity.HasQueryFilter(u => !u.IsDeleted);
            entity.HasOne(u => u.Department)
                .WithMany()
                .HasForeignKey(u => u.DepartmentId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        // Department
        modelBuilder.Entity<Department>(entity =>
        {
            entity.HasIndex(d => d.Name).IsUnique();
            entity.HasQueryFilter(d => !d.IsDeleted);
        });

        // Permission
        modelBuilder.Entity<Permission>(entity =>
        {
            entity.HasIndex(p => p.Code).IsUnique();
            entity.HasQueryFilter(p => !p.IsDeleted);
        });

        // Role
        modelBuilder.Entity<Role>(entity =>
        {
            entity.HasIndex(r => r.Name).IsUnique();
            entity.HasQueryFilter(r => !r.IsDeleted);
        });

        // Province
        modelBuilder.Entity<Province>(entity =>
        {
            entity.HasIndex(p => p.Name).IsUnique();
            entity.HasIndex(p => p.Code).IsUnique();
            entity.HasQueryFilter(p => !p.IsDeleted);
        });

        // OrganizationType
        modelBuilder.Entity<OrganizationType>(entity =>
        {
            entity.HasIndex(o => o.Name).IsUnique();
            entity.HasQueryFilter(o => !o.IsDeleted);
        });

        // Organization
        modelBuilder.Entity<Organization>(entity =>
        {
            entity.HasIndex(o => o.Name).IsUnique();
            entity.HasOne(o => o.OrganizationType)
                .WithMany()
                .HasForeignKey(o => o.OrganizationTypeId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(o => o.Province)
                .WithMany()
                .HasForeignKey(o => o.ProvinceId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasQueryFilter(o => !o.IsDeleted);
        });

        // OrganizationAgent
        modelBuilder.Entity<OrganizationAgent>(entity =>
        {
            entity.HasIndex(oa => oa.OrganizationId);
            entity.HasOne(oa => oa.Organization)
                .WithMany(o => o.Agents)
                .HasForeignKey(oa => oa.OrganizationId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasQueryFilter(oa => !oa.IsDeleted);
        });

        // CurrentSoftware
        modelBuilder.Entity<CurrentSoftware>(entity =>
        {
            entity.HasIndex(c => c.Name).IsUnique();
            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        // LeadSource
        modelBuilder.Entity<LeadSource>(entity =>
        {
            entity.HasIndex(l => l.Name).IsUnique();
            entity.HasQueryFilter(l => !l.IsDeleted);
        });

        // FollowUpResult
        modelBuilder.Entity<FollowUpResult>(entity =>
        {
            entity.HasIndex(f => f.Name).IsUnique();
            entity.HasQueryFilter(f => !f.IsDeleted);
        });

        // LossReason
        modelBuilder.Entity<LossReason>(entity =>
        {
            entity.HasIndex(l => l.Name).IsUnique();
            entity.HasQueryFilter(l => !l.IsDeleted);
        });

        // CRMStatus
        modelBuilder.Entity<CRMStatus>(entity =>
        {
            entity.HasIndex(c => c.Name).IsUnique();
            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        // CRMLead
        modelBuilder.Entity<CRMLead>(entity =>
        {
            entity.HasIndex(l => l.Code).IsUnique();
            entity.HasIndex(l => l.OrganizationId);
            entity.HasIndex(l => l.AssignedUserId);
            entity.HasIndex(l => l.StatusId);
            entity.HasIndex(l => l.LeadSourceId);
            entity.HasIndex(l => l.Temperature);
            entity.HasIndex(l => l.CreatedAt);
            entity.HasOne(l => l.Organization)
                .WithMany()
                .HasForeignKey(l => l.OrganizationId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(l => l.Agent)
                .WithMany()
                .HasForeignKey(l => l.AgentId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(l => l.LeadSource)
                .WithMany()
                .HasForeignKey(l => l.LeadSourceId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(l => l.CurrentSoftware)
                .WithMany()
                .HasForeignKey(l => l.CurrentSoftwareId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(l => l.AssignedUser)
                .WithMany()
                .HasForeignKey(l => l.AssignedUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(l => l.CreatedByUser)
                .WithMany()
                .HasForeignKey(l => l.CreatedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(l => l.Status)
                .WithMany()
                .HasForeignKey(l => l.StatusId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(l => l.LossReason)
                .WithMany()
                .HasForeignKey(l => l.LossReasonId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasQueryFilter(l => !l.IsDeleted);
        });

        // CRMContact
        modelBuilder.Entity<CRMContact>(entity =>
        {
            entity.HasIndex(c => c.CRMLeadId);
            entity.HasIndex(c => c.ContactAt);
            entity.HasOne(c => c.CRMLead)
                .WithMany(l => l.Contacts)
                .HasForeignKey(c => c.CRMLeadId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(c => c.OrganizationAgent)
                .WithMany()
                .HasForeignKey(c => c.OrganizationAgentId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(c => c.FollowUpResult)
                .WithMany()
                .HasForeignKey(c => c.FollowUpResultId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(c => c.User)
                .WithMany()
                .HasForeignKey(c => c.UserId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasQueryFilter(c => !c.IsDeleted);
        });

        // CRMFollowUp
        modelBuilder.Entity<CRMFollowUp>(entity =>
        {
            entity.HasIndex(f => f.CRMLeadId);
            entity.HasIndex(f => f.ScheduledAt);
            entity.HasIndex(f => f.Status);
            entity.HasIndex(f => f.AssignedUserId);
            entity.HasIndex(f => new { f.CRMLeadId, f.SequenceNumber }).IsUnique();
            entity.HasOne(f => f.CRMLead)
                .WithMany(l => l.FollowUps)
                .HasForeignKey(f => f.CRMLeadId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(f => f.FollowUpResult)
                .WithMany()
                .HasForeignKey(f => f.FollowUpResultId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(f => f.AssignedUser)
                .WithMany()
                .HasForeignKey(f => f.AssignedUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasQueryFilter(f => !f.IsDeleted);
        });

        // CRMDemoMeeting
        modelBuilder.Entity<CRMDemoMeeting>(entity =>
        {
            entity.HasIndex(d => d.CRMLeadId);
            entity.HasIndex(d => d.MeetingAt);
            entity.HasIndex(d => d.OrganizationAgentId);
            entity.HasIndex(d => new { d.PresenterUserId, d.MeetingAt });
            entity.HasOne(d => d.CRMLead)
                .WithMany(l => l.DemoMeetings)
                .HasForeignKey(d => d.CRMLeadId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(d => d.OrganizationAgent)
                .WithMany()
                .HasForeignKey(d => d.OrganizationAgentId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(d => d.PresenterUser)
                .WithMany()
                .HasForeignKey(d => d.PresenterUserId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasQueryFilter(d => !d.IsDeleted);
        });

        // CRMLeadAssignment
        modelBuilder.Entity<CRMLeadAssignment>(entity =>
        {
            entity.HasIndex(a => a.CRMLeadId);
            entity.HasOne(a => a.CRMLead)
                .WithMany(l => l.Assignments)
                .HasForeignKey(a => a.CRMLeadId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(a => a.FromUser)
                .WithMany()
                .HasForeignKey(a => a.FromUserId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(a => a.ToUser)
                .WithMany()
                .HasForeignKey(a => a.ToUserId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasQueryFilter(a => !a.IsDeleted);
        });

        // CRMStatusHistory (audit table - no soft delete)
        modelBuilder.Entity<CRMStatusHistory>(entity =>
        {
            entity.HasIndex(h => h.CRMLeadId);
            entity.HasOne(h => h.CRMLead)
                .WithMany(l => l.StatusHistories)
                .HasForeignKey(h => h.CRMLeadId)
                .OnDelete(DeleteBehavior.Cascade);
            entity.HasOne(h => h.FromStatus)
                .WithMany()
                .HasForeignKey(h => h.FromStatusId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(h => h.ToStatus)
                .WithMany()
                .HasForeignKey(h => h.ToStatusId)
                .OnDelete(DeleteBehavior.Restrict);
            entity.HasOne(h => h.LossReason)
                .WithMany()
                .HasForeignKey(h => h.LossReasonId)
                .OnDelete(DeleteBehavior.SetNull);
            entity.HasOne(h => h.ChangedByUser)
                .WithMany()
                .HasForeignKey(h => h.ChangedByUserId)
                .OnDelete(DeleteBehavior.SetNull);
        });

        modelBuilder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }

    private void ApplyAuditing()
    {
        var now = DateTime.UtcNow;
        foreach (var entry in ChangeTracker.Entries<BaseEntity>())
        {
            switch (entry.State)
            {
                case EntityState.Added:
                    entry.Entity.CreatedAt = now;
                    break;
                case EntityState.Modified:
                    entry.Entity.UpdatedAt = now;
                    break;
            }
        }
    }
}
