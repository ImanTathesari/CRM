using System.Linq.Expressions;
using System.Security.Claims;
using CRM.Application.Common.Dtos;
using CRM.Application.Features.Reports;
using CRM.Application.Features.Reports.Dtos;
using CRM.Application.Interfaces;
using CRM.Api.Security;
using CRM.Domain.Entities;
using CRM.Domain.Enums;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Services;

public class ReportService : IReportService
{
    private readonly IAppDbContext _db;

    public ReportService(IAppDbContext db)
    {
        _db = db;
    }

    // ------------------------------------------------------------------
    // 1. Comprehensive marketing report (20 columns, one row per lead)
    // ------------------------------------------------------------------

    public async Task<PagedResult<MarketingReportRowDto>> GetMarketingReportAsync(
        MarketingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var page = Math.Max(request.Page, 1);
        var pageSize = Math.Max(request.PageSize, 1);

        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, user, ct);

        query = ApplyMarketingFilters(query, request);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(MarketingProjection)
            .ToListAsync(ct);

        return new PagedResult<MarketingReportRowDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<byte[]> ExportMarketingReportExcelAsync(
        MarketingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, user, ct);

        query = ApplyMarketingFilters(query, request);

        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .Select(MarketingProjection)
            .ToListAsync(ct);

        return ExcelHelper.ExportToExcel("گزارش-جامع-بازاریابی", items,
            ("کارمند ثبت‌کننده", x => x.CreatedByUserName),
            ("عنوان", x => x.OrganizationName),
            ("نوع سازمان", x => x.OrganizationTypeName),
            ("سایت", x => x.Website),
            ("استان", x => x.ProvinceName),
            ("آدرس", x => x.Address),
            ("تلفن", x => x.Phone),
            ("نماینده شرکت", x => x.AgentFullName),
            ("تعداد کارشناسان", x => x.ExpertCount),
            ("حجم دیتا", x => x.DataVolume),
            ("نرم‌افزار فعلی", x => x.CurrentSoftwareName),
            ("کارمند پیگیری‌کننده", x => x.AssignedUserName),
            ("تاریخ اولین تماس", x => x.FirstContactAt),
            ("زمان پیگیری اول", x => x.FirstFollowUpAt),
            ("نتیجه پیگیری اول", x => x.FirstFollowUpResult),
            ("زمان پیگیری دوم", x => x.SecondFollowUpAt),
            ("نتیجه پیگیری دوم", x => x.SecondFollowUpResult),
            ("وضعیت", x => x.StatusName),
            ("زمان جلسه دمو", x => x.DemoMeetingAt),
            ("توضیحات وضعیت", x => x.StatusDescription));
    }

    private static IQueryable<CRMLead> ApplyMarketingFilters(IQueryable<CRMLead> query, MarketingReportQueryRequest request)
    {
        if (!string.IsNullOrWhiteSpace(request.OrganizationName))
        {
            var name = request.OrganizationName.Trim();
            query = query.Where(l => l.Organization.Name.Contains(name));
        }

        if (request.OrganizationTypeId.HasValue)
        {
            query = query.Where(l => l.Organization.OrganizationTypeId == request.OrganizationTypeId.Value);
        }

        if (request.ProvinceId.HasValue)
        {
            query = query.Where(l => l.Organization.ProvinceId == request.ProvinceId.Value);
        }

        if (request.CreatedByUserId.HasValue)
        {
            query = query.Where(l => l.CreatedByUserId == request.CreatedByUserId.Value);
        }

        if (request.AssignedUserId.HasValue)
        {
            query = query.Where(l => l.AssignedUserId == request.AssignedUserId.Value);
        }

        if (request.CurrentSoftwareId.HasValue)
        {
            query = query.Where(l => l.CurrentSoftwareId == request.CurrentSoftwareId.Value);
        }

        if (request.StatusId.HasValue)
        {
            query = query.Where(l => l.StatusId == request.StatusId.Value);
        }

        if (request.LeadSourceId.HasValue)
        {
            query = query.Where(l => l.LeadSourceId == request.LeadSourceId.Value);
        }

        if (request.FirstContactAtFrom.HasValue)
        {
            query = query.Where(l => l.FirstContactAt >= request.FirstContactAtFrom.Value);
        }

        if (request.FirstContactAtTo.HasValue)
        {
            query = query.Where(l => l.FirstContactAt <= request.FirstContactAtTo.Value);
        }

        if (request.FollowUpAtFrom.HasValue || request.FollowUpAtTo.HasValue)
        {
            var from = request.FollowUpAtFrom;
            var to = request.FollowUpAtTo;
            query = query.Where(l => l.FollowUps.Any(f =>
                (!from.HasValue || f.ScheduledAt >= from.Value) &&
                (!to.HasValue || f.ScheduledAt <= to.Value)));
        }

        if (request.DemoMeetingAtFrom.HasValue || request.DemoMeetingAtTo.HasValue)
        {
            var from = request.DemoMeetingAtFrom;
            var to = request.DemoMeetingAtTo;
            query = query.Where(l => l.DemoMeetings.Any(d =>
                (!from.HasValue || d.MeetingAt >= from.Value) &&
                (!to.HasValue || d.MeetingAt <= to.Value)));
        }

        return query;
    }

    private static readonly Expression<Func<CRMLead, MarketingReportRowDto>> MarketingProjection = l => new MarketingReportRowDto
    {
        CreatedByUserName = l.CreatedByUser != null ? l.CreatedByUser.Username : (l.CreatedBy ?? string.Empty),
        OrganizationName = l.Organization.Name,
        OrganizationTypeName = l.Organization.OrganizationType.Name,
        Website = l.Organization.Website,
        ProvinceName = l.Organization.Province.Name,
        Address = l.Organization.Address,
        Phone = l.Organization.Phone,
        AgentFullName = l.Agent != null ? l.Agent.FullName : string.Empty,
        ExpertCount = l.ExpertCount,
        DataVolume = l.DataVolume,
        CurrentSoftwareName = l.CurrentSoftware != null ? l.CurrentSoftware.Name : string.Empty,
        AssignedUserName = l.AssignedUser != null ? l.AssignedUser.Username : string.Empty,
        FirstContactAt = l.FirstContactAt,
        FirstFollowUpAt = l.FollowUps
            .Where(f => f.SequenceNumber == 1)
            .OrderBy(f => f.ScheduledAt)
            .Select(f => f.ScheduledAt)
            .FirstOrDefault(),
        FirstFollowUpResult = l.FollowUps
            .Where(f => f.SequenceNumber == 1)
            .OrderBy(f => f.ScheduledAt)
            .Select(f => f.FollowUpResult.Name)
            .FirstOrDefault() ?? string.Empty,
        SecondFollowUpAt = l.FollowUps
            .Where(f => f.SequenceNumber == 2)
            .OrderBy(f => f.ScheduledAt)
            .Select(f => f.ScheduledAt)
            .FirstOrDefault(),
        SecondFollowUpResult = l.FollowUps
            .Where(f => f.SequenceNumber == 2)
            .OrderBy(f => f.ScheduledAt)
            .Select(f => f.FollowUpResult.Name)
            .FirstOrDefault() ?? string.Empty,
        StatusName = l.Status.Name,
        DemoMeetingAt = l.DemoMeetings
            .OrderByDescending(d => d.MeetingAt)
            .Select(d => d.MeetingAt)
            .FirstOrDefault(),
        StatusDescription = l.StatusDescription
    };

    // ------------------------------------------------------------------
    // 2. Calls and follow-ups report
    // ------------------------------------------------------------------

    public async Task<PagedResult<CallFollowUpRowDto>> GetCallFollowUpReportAsync(
        CallFollowUpReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var page = Math.Max(request.Page, 1);
        var pageSize = Math.Max(request.PageSize, 1);

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(user, ct);
        var query = BuildCallFollowUpQuery(accessibleLeadIds, request);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.ActivityAt)
            .ThenByDescending(x => x.CustomerName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return new PagedResult<CallFollowUpRowDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<byte[]> ExportCallFollowUpReportExcelAsync(
        CallFollowUpReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(user, ct);
        var query = BuildCallFollowUpQuery(accessibleLeadIds, request);

        var items = await query
            .OrderByDescending(x => x.ActivityAt)
            .ThenByDescending(x => x.CustomerName)
            .ToListAsync(ct);

        return ExcelHelper.ExportToExcel("گزارش-تماس-و-پیگیری", items,
            ("مشتری", x => x.CustomerName),
            ("نوع سازمان", x => x.OrganizationTypeName),
            ("نوع فعالیت", x => x.ActivityType),
            ("کارمند مسئول", x => x.ResponsibleEmployee),
            ("زمان برنامه‌ریزی‌شده", x => x.ScheduledAt),
            ("زمان انجام", x => x.CompletedAt),
            ("نتیجه", x => x.Result),
            ("وضعیت انجام", x => x.CompletionStatus),
            ("توضیحات", x => x.Description));
    }

    private IQueryable<CallFollowUpRowDto> BuildCallFollowUpQuery(
        IQueryable<Guid> accessibleLeadIds, CallFollowUpReportQueryRequest request)
    {
        var showContacts = string.IsNullOrWhiteSpace(request.ActivityType) || request.ActivityType == "تماس";
        var showFollowUps = string.IsNullOrWhiteSpace(request.ActivityType) || request.ActivityType == "پیگیری";

        IQueryable<CallFollowUpRowDto> contactsQuery = null!;
        IQueryable<CallFollowUpRowDto> followUpsQuery = null!;

        if (showContacts)
        {
            var contacts = _db.CRMContacts.AsNoTracking()
                .Where(c => accessibleLeadIds.Contains(c.CRMLeadId));

            if (!string.IsNullOrWhiteSpace(request.CustomerName))
            {
                var name = request.CustomerName.Trim();
                contacts = contacts.Where(c => c.CRMLead.Organization.Name.Contains(name));
            }

            if (request.UserId.HasValue)
            {
                contacts = contacts.Where(c => c.UserId == request.UserId.Value);
            }

            if (request.FollowUpResultId.HasValue)
            {
                contacts = contacts.Where(c => c.FollowUpResultId == request.FollowUpResultId.Value);
            }

            contactsQuery = contacts.Select(c => new CallFollowUpRowDto
            {
                CustomerName = c.CRMLead.Organization.Name,
                OrganizationTypeName = c.CRMLead.Organization.OrganizationType.Name,
                ActivityType = "تماس",
                ResponsibleEmployee = c.User.Username,
                ScheduledAt = c.ContactAt,
                CompletedAt = c.ContactAt,
                Result = c.FollowUpResult.Name,
                CompletionStatus = "انجام شده",
                Description = c.Notes,
                ActivityAt = c.ContactAt
            });
        }

        if (showFollowUps)
        {
            var followUps = _db.CRMFollowUps.AsNoTracking()
                .Where(f => accessibleLeadIds.Contains(f.CRMLeadId));

            if (!string.IsNullOrWhiteSpace(request.CustomerName))
            {
                var name = request.CustomerName.Trim();
                followUps = followUps.Where(f => f.CRMLead.Organization.Name.Contains(name));
            }

            if (request.UserId.HasValue)
            {
                followUps = followUps.Where(f => f.AssignedUserId == request.UserId.Value);
            }

            if (request.FollowUpResultId.HasValue)
            {
                followUps = followUps.Where(f => f.FollowUpResultId == request.FollowUpResultId.Value);
            }

            followUpsQuery = followUps.Select(f => new CallFollowUpRowDto
            {
                CustomerName = f.CRMLead.Organization.Name,
                OrganizationTypeName = f.CRMLead.Organization.OrganizationType.Name,
                ActivityType = "پیگیری",
                ResponsibleEmployee = f.AssignedUser != null ? f.AssignedUser.Username : string.Empty,
                ScheduledAt = f.ScheduledAt,
                CompletedAt = f.CompletedAt,
                Result = f.FollowUpResult.Name,
                CompletionStatus = f.Status == FollowUpStatus.Open ? "باز"
                    : f.Status == FollowUpStatus.Completed ? "انجام شده"
                    : f.Status == FollowUpStatus.Cancelled ? "لغو شده"
                    : "نامشخص",
                Description = f.Notes,
                ActivityAt = f.ScheduledAt
            });
        }

        IQueryable<CallFollowUpRowDto> combined;
        if (showContacts && showFollowUps)
        {
            combined = contactsQuery.Concat(followUpsQuery);
        }
        else if (showContacts)
        {
            combined = contactsQuery;
        }
        else
        {
            combined = followUpsQuery;
        }

        if (request.ActivityAtFrom.HasValue)
        {
            combined = combined.Where(x => x.ActivityAt >= request.ActivityAtFrom.Value);
        }

        if (request.ActivityAtTo.HasValue)
        {
            combined = combined.Where(x => x.ActivityAt <= request.ActivityAtTo.Value);
        }

        return combined;
    }

    // ------------------------------------------------------------------
    // 3. Employee performance report
    // ------------------------------------------------------------------

    public async Task<PagedResult<EmployeePerformanceRowDto>> GetEmployeePerformanceReportAsync(
        EmployeePerformanceQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var page = Math.Max(request.Page, 1);
        var pageSize = Math.Max(request.PageSize, 1);

        var (userQuery, totalCount) = await BuildEmployeeUserQueryAsync(request, user, ct);

        var now = DateTime.UtcNow;

        var items = await userQuery
            .OrderBy(u => u.Username)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(u => new EmployeePerformanceRowDto
            {
                EmployeeName = u.Username,
                DepartmentName = u.Department != null ? u.Department.Name : null,
                CustomersUnderResponsibility = _db.CRMLeads.Count(l => l.AssignedUserId == u.Id),
                CallsCompleted = _db.CRMContacts.Count(c => c.UserId == u.Id),
                FollowUpsCompleted = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.Status == FollowUpStatus.Completed),
                FollowUpsOpen = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.Status == FollowUpStatus.Open),
                FollowUpsOverdue = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.ScheduledAt < now && f.Status != FollowUpStatus.Completed),
                DemoMeetings = _db.CRMDemoMeetings.Count(d => d.PresenterUserId == u.Id),
                SuccessfulCustomers = _db.CRMLeads.Count(l =>
                    l.AssignedUserId == u.Id && l.Status.Name == "موفق"),
                UnsuccessfulCustomers = _db.CRMLeads.Count(l =>
                    l.AssignedUserId == u.Id && l.Status.Name == "ناموفق"),
                ConversionRate = 0
            })
            .ToListAsync(ct);

        foreach (var item in items)
        {
            item.ConversionRate = item.CustomersUnderResponsibility > 0
                ? Math.Round((double)item.SuccessfulCustomers / item.CustomersUnderResponsibility * 100, 2)
                : 0;
        }

        return new PagedResult<EmployeePerformanceRowDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<byte[]> ExportEmployeePerformanceReportExcelAsync(
        EmployeePerformanceQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var (userQuery, _) = await BuildEmployeeUserQueryAsync(request, user, ct);

        var now = DateTime.UtcNow;
        var items = await userQuery
            .OrderBy(u => u.Username)
            .Select(u => new EmployeePerformanceRowDto
            {
                EmployeeName = u.Username,
                DepartmentName = u.Department != null ? u.Department.Name : null,
                CustomersUnderResponsibility = _db.CRMLeads.Count(l => l.AssignedUserId == u.Id),
                CallsCompleted = _db.CRMContacts.Count(c => c.UserId == u.Id),
                FollowUpsCompleted = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.Status == FollowUpStatus.Completed),
                FollowUpsOpen = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.Status == FollowUpStatus.Open),
                FollowUpsOverdue = _db.CRMFollowUps.Count(f =>
                    f.AssignedUserId == u.Id && f.ScheduledAt < now && f.Status != FollowUpStatus.Completed),
                DemoMeetings = _db.CRMDemoMeetings.Count(d => d.PresenterUserId == u.Id),
                SuccessfulCustomers = _db.CRMLeads.Count(l =>
                    l.AssignedUserId == u.Id && l.Status.Name == "موفق"),
                UnsuccessfulCustomers = _db.CRMLeads.Count(l =>
                    l.AssignedUserId == u.Id && l.Status.Name == "ناموفق"),
                ConversionRate = 0
            })
            .ToListAsync(ct);

        foreach (var item in items)
        {
            item.ConversionRate = item.CustomersUnderResponsibility > 0
                ? Math.Round((double)item.SuccessfulCustomers / item.CustomersUnderResponsibility * 100, 2)
                : 0;
        }

        return ExcelHelper.ExportToExcel("گزارش-عملکرد-کارشناسان", items,
            ("نام کارمند", x => x.EmployeeName),
            ("واحد سازمانی", x => x.DepartmentName),
            ("مشتریان تحت مسئولیت", x => x.CustomersUnderResponsibility),
            ("تماس‌های انجام‌شده", x => x.CallsCompleted),
            ("پیگیری‌های انجام‌شده", x => x.FollowUpsCompleted),
            ("پیگیری‌های باز", x => x.FollowUpsOpen),
            ("پیگیری‌های عقب‌افتاده", x => x.FollowUpsOverdue),
            ("جلسات دمو", x => x.DemoMeetings),
            ("مشتریان موفق", x => x.SuccessfulCustomers),
            ("مشتریان ناموفق", x => x.UnsuccessfulCustomers),
            ("نرخ تبدیل", x => x.ConversionRate));
    }

    private async Task<(IQueryable<User> Query, int TotalCount)> BuildEmployeeUserQueryAsync(
        EmployeePerformanceQueryRequest request, ClaimsPrincipal user, CancellationToken ct)
    {
        var userId = user.GetUserId();
        var role = user.GetRole();

        var userQuery = _db.Users
            .AsNoTracking()
            .Where(u => !u.IsDeleted && u.IsActive);

        if (string.Equals(role, CrmAccess.AdminRole, StringComparison.OrdinalIgnoreCase))
        {
            // admin sees all employees
        }
        else if (string.Equals(role, CrmAccess.ManagerRole, StringComparison.OrdinalIgnoreCase))
        {
            if (!userId.HasValue)
            {
                userQuery = userQuery.Where(u => false);
            }
            else
            {
                var departmentId = await _db.Users
                    .Where(u => u.Id == userId.Value)
                    .Select(u => u.DepartmentId)
                    .FirstOrDefaultAsync(ct);

                if (departmentId.HasValue)
                {
                    userQuery = userQuery.Where(u => u.Id == userId.Value || u.DepartmentId == departmentId.Value);
                }
                else
                {
                    userQuery = userQuery.Where(u => u.Id == userId.Value);
                }
            }
        }
        else
        {
            if (!userId.HasValue)
            {
                userQuery = userQuery.Where(u => false);
            }
            else
            {
                userQuery = userQuery.Where(u => u.Id == userId.Value);
            }
        }

        if (!string.IsNullOrWhiteSpace(request.EmployeeName))
        {
            var name = request.EmployeeName.Trim();
            userQuery = userQuery.Where(u => u.Username.Contains(name));
        }

        if (request.DepartmentId.HasValue)
        {
            userQuery = userQuery.Where(u => u.DepartmentId == request.DepartmentId.Value);
        }

        var totalCount = await userQuery.CountAsync(ct);
        return (userQuery, totalCount);
    }

    // ------------------------------------------------------------------
    // 4. Customer status and loss reasons report
    // ------------------------------------------------------------------

    public async Task<PagedResult<CustomerStatusRowDto>> GetCustomerStatusReportAsync(
        CustomerStatusReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var page = Math.Max(request.Page, 1);
        var pageSize = Math.Max(request.PageSize, 1);

        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, user, ct);

        query = ApplyCustomerStatusFilters(query, request);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(CustomerStatusProjection)
            .ToListAsync(ct);

        return new PagedResult<CustomerStatusRowDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<byte[]> ExportCustomerStatusReportExcelAsync(
        CustomerStatusReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, user, ct);

        query = ApplyCustomerStatusFilters(query, request);

        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .Select(CustomerStatusProjection)
            .ToListAsync(ct);

        return ExcelHelper.ExportToExcel("گزارش-وضعیت-مشتریان", items,
            ("عنوان مشتری", x => x.CustomerName),
            ("نوع سازمان", x => x.OrganizationTypeName),
            ("استان", x => x.ProvinceName),
            ("منبع سرنخ", x => x.LeadSourceName),
            ("کارشناس", x => x.Specialist),
            ("وضعیت فعلی", x => x.CurrentStatus),
            ("دلیل عدم موفقیت", x => x.FailureReason),
            ("تاریخ آخرین تغییر وضعیت", x => x.LastStatusChangeAt),
            ("توضیحات", x => x.Description));
    }

    private static IQueryable<CRMLead> ApplyCustomerStatusFilters(IQueryable<CRMLead> query, CustomerStatusReportQueryRequest request)
    {
        if (!string.IsNullOrWhiteSpace(request.CustomerName))
        {
            var name = request.CustomerName.Trim();
            query = query.Where(l => l.Organization.Name.Contains(name));
        }

        if (request.OrganizationTypeId.HasValue)
        {
            query = query.Where(l => l.Organization.OrganizationTypeId == request.OrganizationTypeId.Value);
        }

        if (request.ProvinceId.HasValue)
        {
            query = query.Where(l => l.Organization.ProvinceId == request.ProvinceId.Value);
        }

        if (request.LeadSourceId.HasValue)
        {
            query = query.Where(l => l.LeadSourceId == request.LeadSourceId.Value);
        }

        if (request.SpecialistId.HasValue)
        {
            query = query.Where(l => l.AssignedUserId == request.SpecialistId.Value);
        }

        if (request.StatusId.HasValue)
        {
            query = query.Where(l => l.StatusId == request.StatusId.Value);
        }

        if (request.LossReasonId.HasValue)
        {
            query = query.Where(l => l.LossReasonId == request.LossReasonId.Value);
        }

        if (request.LastStatusChangeAtFrom.HasValue)
        {
            var from = request.LastStatusChangeAtFrom.Value;
            query = query.Where(l => l.StatusHistories
                .OrderByDescending(h => h.ChangedAt)
                .Select(h => h.ChangedAt)
                .FirstOrDefault() >= from);
        }

        if (request.LastStatusChangeAtTo.HasValue)
        {
            var to = request.LastStatusChangeAtTo.Value;
            query = query.Where(l => l.StatusHistories
                .OrderByDescending(h => h.ChangedAt)
                .Select(h => h.ChangedAt)
                .FirstOrDefault() <= to);
        }

        return query;
    }

    private static readonly Expression<Func<CRMLead, CustomerStatusRowDto>> CustomerStatusProjection = l => new CustomerStatusRowDto
    {
        CustomerName = l.Organization.Name,
        OrganizationTypeName = l.Organization.OrganizationType.Name,
        ProvinceName = l.Organization.Province.Name,
        LeadSourceName = l.LeadSource.Name,
        Specialist = l.AssignedUser != null ? l.AssignedUser.Username : string.Empty,
        CurrentStatus = l.Status.Name,
        FailureReason = l.LossReason != null ? l.LossReason.Name : null,
        LastStatusChangeAt = l.StatusHistories
            .OrderByDescending(h => h.ChangedAt)
            .Select(h => h.ChangedAt)
            .FirstOrDefault(),
        Description = l.StatusDescription
    };

    // ------------------------------------------------------------------
    // 5. Demo meetings report
    // ------------------------------------------------------------------

    public async Task<PagedResult<DemoMeetingRowDto>> GetDemoMeetingReportAsync(
        DemoMeetingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var page = Math.Max(request.Page, 1);
        var pageSize = Math.Max(request.PageSize, 1);

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(user, ct);
        var query = BuildDemoMeetingQuery(accessibleLeadIds, request);

        var totalCount = await query.CountAsync(ct);
        var items = await query
            .OrderByDescending(x => x.MeetingAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return new PagedResult<DemoMeetingRowDto>
        {
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<byte[]> ExportDemoMeetingReportExcelAsync(
        DemoMeetingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default)
    {
        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(user, ct);
        var query = BuildDemoMeetingQuery(accessibleLeadIds, request);

        var items = await query
            .OrderByDescending(x => x.MeetingAt)
            .ToListAsync(ct);

        return ExcelHelper.ExportToExcel("گزارش-جلسات-دمو", items,
            ("مشتری", x => x.CustomerName),
            ("نماینده", x => x.Representative),
            ("تاریخ و ساعت جلسه", x => x.MeetingAt),
            ("کارشناس ارائه‌دهنده", x => x.Presenter),
            ("وضعیت جلسه", x => x.MeetingStatus),
            ("نتیجه جلسه", x => x.MeetingResult),
            ("توضیحات", x => x.Description));
    }

    private IQueryable<DemoMeetingRowDto> BuildDemoMeetingQuery(
        IQueryable<Guid> accessibleLeadIds, DemoMeetingReportQueryRequest request)
    {
        var query = _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => accessibleLeadIds.Contains(d.CRMLeadId));

        if (!string.IsNullOrWhiteSpace(request.CustomerName))
        {
            var name = request.CustomerName.Trim();
            query = query.Where(d => d.CRMLead.Organization.Name.Contains(name));
        }

        if (!string.IsNullOrWhiteSpace(request.Representative))
        {
            var name = request.Representative.Trim();
            query = query.Where(d => d.OrganizationAgent != null && d.OrganizationAgent.FullName.Contains(name));
        }

        if (request.PresenterUserId.HasValue)
        {
            query = query.Where(d => d.PresenterUserId == request.PresenterUserId.Value);
        }

        if (request.Status.HasValue)
        {
            query = query.Where(d => d.Status == request.Status.Value);
        }

        if (!string.IsNullOrWhiteSpace(request.Result))
        {
            var result = request.Result.Trim();
            query = query.Where(d => d.Result != null && d.Result.Contains(result));
        }

        if (request.MeetingAtFrom.HasValue)
        {
            query = query.Where(d => d.MeetingAt >= request.MeetingAtFrom.Value);
        }

        if (request.MeetingAtTo.HasValue)
        {
            query = query.Where(d => d.MeetingAt <= request.MeetingAtTo.Value);
        }

        return query.Select(d => new DemoMeetingRowDto
        {
            CustomerName = d.CRMLead.Organization.Name,
            Representative = d.OrganizationAgent != null ? d.OrganizationAgent.FullName : string.Empty,
            MeetingAt = d.MeetingAt,
            Presenter = d.PresenterUser != null ? d.PresenterUser.Username : string.Empty,
            MeetingStatus = d.Status == DemoMeetingStatus.Scheduled ? "برنامه‌ریزی شده"
                : d.Status == DemoMeetingStatus.Completed ? "انجام شده"
                : d.Status == DemoMeetingStatus.Cancelled ? "لغو شده"
                : d.Status == DemoMeetingStatus.NoShow ? "عدم حضور"
                : "نامشخص",
            MeetingResult = d.Result ?? string.Empty,
            Description = d.Notes
        });
    }
}
