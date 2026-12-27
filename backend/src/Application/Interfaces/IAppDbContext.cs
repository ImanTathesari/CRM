using CRM.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace CRM.Application.Interfaces;

public interface IAppDbContext
{
    DbSet<User> Users { get; }
    DbSet<Department> Departments { get; }
    DbSet<Permission> Permissions { get; }
    DbSet<Province> Provinces { get; }
    DbSet<OrganizationType> OrganizationTypes { get; }
    DbSet<Organization> Organizations { get; }
    DbSet<OrganizationAgent> OrganizationAgents { get; }
    DbSet<CurrentSoftware> CurrentSoftwares { get; }
    DbSet<LeadSource> LeadSources { get; }
    DbSet<FollowUpResult> FollowUpResults { get; }
    DbSet<LossReason> LossReasons { get; }
    DbSet<CRMStatus> CRMStatuses { get; }
    DbSet<CRMLead> CRMLeads { get; }
    DbSet<CRMContact> CRMContacts { get; }
    DbSet<CRMFollowUp> CRMFollowUps { get; }
    DbSet<CRMDemoMeeting> CRMDemoMeetings { get; }
    DbSet<CRMLeadAssignment> CRMLeadAssignments { get; }
    DbSet<CRMStatusHistory> CRMStatusHistories { get; }
    DbSet<Role> Roles { get; }
    Task<int> SaveChangesAsync(CancellationToken ct = default);
}
