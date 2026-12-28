using System.Security.Claims;
using CRM.Application.Features.Dashboard.Dtos;
using CRM.Application.Interfaces;
using CRM.Api.Security;
using CRM.Domain.Entities;
using CRM.Domain.Enums;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services;

public class DashboardService
{
    private readonly IAppDbContext _db;

    public DashboardService(IAppDbContext db)
    {
        _db = db;
    }

    public async Task<DashboardDto> GetDashboardAsync(
        DashboardQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var todayStart = now.Date;
        var tomorrowStart = todayStart.AddDays(1);

        var from = (request.From ?? todayStart.AddDays(-30)).Date;
        var toInclusive = (request.To ?? todayStart).Date;
        var toExclusive = toInclusive.AddDays(1);

        // Row-level lead access: Admin = all, Manager = team + self, User = self.
        var leads = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, user, ct);

        // Optional dashboard filter bar (applied on top of row-level access, so it can only narrow scope).
        if (request.AssignedUserId.HasValue && request.AssignedUserId != Guid.Empty)
        {
            leads = leads.Where(l => l.AssignedUserId == request.AssignedUserId.Value);
        }
        if (request.DepartmentId.HasValue && request.DepartmentId != Guid.Empty)
        {
            var dept = request.DepartmentId.Value;
            leads = leads.Where(l => l.AssignedUser != null && l.AssignedUser.DepartmentId == dept);
        }
        if (request.OrganizationTypeId.HasValue && request.OrganizationTypeId != Guid.Empty)
        {
            var orgType = request.OrganizationTypeId.Value;
            leads = leads.Where(l => l.Organization.OrganizationTypeId == orgType);
        }
        if (request.ProvinceId.HasValue && request.ProvinceId != Guid.Empty)
        {
            var province = request.ProvinceId.Value;
            leads = leads.Where(l => l.Organization.ProvinceId == province);
        }

        var accessibleLeadIds = leads.Select(l => l.Id);

        // ------------------------------------------------------------------
        // KPI cards
        // ------------------------------------------------------------------
        var totalActive = await leads.CountAsync(l => !l.Status.IsClosed, ct);
        var newCustomers = await leads.CountAsync(l => l.CreatedAt >= from && l.CreatedAt < toExclusive, ct);

        var followUps = _db.CRMFollowUps.AsNoTracking()
            .Where(f => accessibleLeadIds.Contains(f.CRMLeadId));

        var todaysFollowUps = await followUps.CountAsync(
            f => f.Status == FollowUpStatus.Open && f.ScheduledAt >= todayStart && f.ScheduledAt < tomorrowStart, ct);
        var overdueFollowUps = await followUps.CountAsync(
            f => f.Status == FollowUpStatus.Open && f.ScheduledAt < todayStart, ct);

        var demoMeetings = _db.CRMDemoMeetings.AsNoTracking()
            .Where(d => accessibleLeadIds.Contains(d.CRMLeadId));
        var demoMeetingsInRange = await demoMeetings.CountAsync(
            d => d.MeetingAt >= from && d.MeetingAt < toExclusive, ct);

        var closedLeads = await leads.CountAsync(l => l.Status.IsClosed, ct);
        var successfulLeads = await leads.CountAsync(l => l.Status.IsClosed && l.Status.Name == "موفق", ct);
        var conversionRate = closedLeads > 0
            ? Math.Round((double)successfulLeads / closedLeads * 100, 2)
            : 0;

        var stats = new DashboardStatsDto
        {
            TotalActiveCustomers = totalActive,
            NewCustomersInRange = newCustomers,
            TodaysFollowUps = todaysFollowUps,
            OverdueFollowUps = overdueFollowUps,
            DemoMeetingsInRange = demoMeetingsInRange,
            ConversionRate = conversionRate
        };

        // ------------------------------------------------------------------
        // Charts
        // ------------------------------------------------------------------
        var statusDistribution = await BuildStatusDistributionAsync(leads, ct);
        var activityTrend = await BuildActivityTrendAsync(leads, accessibleLeadIds, from, toExclusive, ct);
        var agentPerformance = await BuildAgentPerformanceAsync(user, leads, ct);
        var lossReasonDistribution = await BuildLossReasonDistributionAsync(leads, ct);
        var provinceDistribution = await BuildProvinceDistributionAsync(leads, ct);

        return new DashboardDto
        {
            Stats = stats,
            StatusDistribution = statusDistribution,
            ActivityTrend = activityTrend,
            AgentPerformance = agentPerformance,
            LossReasonDistribution = lossReasonDistribution,
            ProvinceDistribution = provinceDistribution
        };
    }

    private static async Task<List<StatusDistributionDto>> BuildStatusDistributionAsync(
        IQueryable<CRMLead> leads, CancellationToken ct)
    {
        return await leads
            .GroupBy(l => new { l.Status.Id, l.Status.Name, l.Status.Color })
            .Select(g => new StatusDistributionDto
            {
                StatusName = g.Key.Name,
                Color = g.Key.Color,
                Count = g.Count()
            })
            .OrderByDescending(x => x.Count)
            .ToListAsync(ct);
    }

    private async Task<List<ActivityTrendDto>> BuildActivityTrendAsync(
        IQueryable<CRMLead> leads,
        IQueryable<Guid> accessibleLeadIds,
        DateTime from,
        DateTime toExclusive,
        CancellationToken ct)
    {
        var newByDay = await leads
            .Where(l => l.CreatedAt >= from && l.CreatedAt < toExclusive)
            .GroupBy(l => l.CreatedAt.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var callsByDay = await _db.CRMContacts.AsNoTracking()
            .Where(c => accessibleLeadIds.Contains(c.CRMLeadId))
            .Where(c => c.ContactAt >= from && c.ContactAt < toExclusive)
            .GroupBy(c => c.ContactAt.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var followUpsByDay = await _db.CRMFollowUps.AsNoTracking()
            .Where(f => accessibleLeadIds.Contains(f.CRMLeadId))
            .Where(f => f.ScheduledAt >= from && f.ScheduledAt < toExclusive)
            .GroupBy(f => f.ScheduledAt.Date)
            .Select(g => new { Date = g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var dict = new Dictionary<string, ActivityTrendDto>();
        foreach (var item in newByDay) AddTrend(dict, item.Date, item.Count, "new");
        foreach (var item in callsByDay) AddTrend(dict, item.Date, item.Count, "call");
        foreach (var item in followUpsByDay) AddTrend(dict, item.Date, item.Count, "followup");

        return dict.Values.OrderBy(x => x.Date).ToList();
    }

    private static void AddTrend(
        Dictionary<string, ActivityTrendDto> dict, DateTime date, int count, string kind)
    {
        var key = date.ToString("yyyy-MM-dd");
        if (!dict.TryGetValue(key, out var entry))
        {
            entry = new ActivityTrendDto { Date = key };
            dict[key] = entry;
        }

        if (kind == "new")
            entry.NewCustomers += count;
        else if (kind == "call")
            entry.Calls += count;
        else
            entry.FollowUps += count;
    }

    private async Task<List<AgentPerformanceDto>> BuildAgentPerformanceAsync(
        ClaimsPrincipal user, IQueryable<CRMLead> leads, CancellationToken ct)
    {
        var userId = user.GetUserId();
        var role = user.GetRole();

        var usersQuery = _db.Users.AsNoTracking()
            .Where(u => !u.IsDeleted && u.IsActive)
            .Select(u => new
            {
                u.Id,
                u.Username,
                u.DepartmentId,
                DepartmentName = u.Department != null ? u.Department.Name : null
            });

        if (role == CrmAccess.ManagerRole)
        {
            if (!userId.HasValue)
            {
                usersQuery = usersQuery.Where(u => false);
            }
            else
            {
                var departmentId = await _db.Users
                    .Where(u => u.Id == userId.Value)
                    .Select(u => u.DepartmentId)
                    .FirstOrDefaultAsync(ct);

                usersQuery = departmentId.HasValue
                    ? usersQuery.Where(u => u.Id == userId.Value || u.DepartmentId == departmentId.Value)
                    : usersQuery.Where(u => u.Id == userId.Value);
            }
        }
        else if (role == CrmAccess.AdminRole)
        {
            // admin sees all employees
        }
        else
        {
            if (!userId.HasValue)
            {
                usersQuery = usersQuery.Where(u => false);
            }
            else
            {
                usersQuery = usersQuery.Where(u => u.Id == userId.Value);
            }
        }

        var userList = await usersQuery.OrderBy(u => u.Username).ToListAsync(ct);

        var leadStats = await leads
            .Where(l => l.AssignedUserId.HasValue)
            .GroupBy(l => l.AssignedUserId)
            .Select(g => new
            {
                UserId = g.Key.GetValueOrDefault(),
                LeadsCount = g.Count(),
                SuccessfulCount = g.Count(l => l.Status.IsClosed && l.Status.Name == "موفق")
            })
            .ToListAsync(ct);

        return userList.Select(u =>
        {
            var stat = leadStats.FirstOrDefault(s => s.UserId == u.Id);
            var leadsCount = stat?.LeadsCount ?? 0;
            var successful = stat?.SuccessfulCount ?? 0;
            return new AgentPerformanceDto
            {
                UserId = u.Id,
                UserName = u.Username,
                DepartmentName = u.DepartmentName,
                LeadsCount = leadsCount,
                SuccessfulCount = successful,
                ConversionRate = leadsCount > 0
                    ? Math.Round((double)successful / leadsCount * 100, 2)
                    : 0
            };
        })
        .OrderByDescending(x => x.LeadsCount)
        .ThenBy(x => x.UserName)
        .ToList();
    }

    private static async Task<List<DistributionItemDto>> BuildLossReasonDistributionAsync(
        IQueryable<CRMLead> leads, CancellationToken ct)
    {
        return await leads
            .Where(l => l.Status.IsClosed && l.Status.Name == "ناموفق" && l.LossReasonId.HasValue)
            .GroupBy(l => l.LossReason!.Name)
            .Select(g => new DistributionItemDto
            {
                Name = g.Key,
                Count = g.Count()
            })
            .OrderByDescending(x => x.Count)
            .ToListAsync(ct);
    }

    private static async Task<List<DistributionItemDto>> BuildProvinceDistributionAsync(
        IQueryable<CRMLead> leads, CancellationToken ct)
    {
        return await leads
            .GroupBy(l => l.Organization.Province.Name)
            .Select(g => new DistributionItemDto
            {
                Name = g.Key,
                Count = g.Count()
            })
            .OrderByDescending(x => x.Count)
            .ToListAsync(ct);
    }
}
