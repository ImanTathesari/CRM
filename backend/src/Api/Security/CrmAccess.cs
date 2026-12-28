using System.Security.Claims;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Security;

public enum LeadAccessResult
{
    Allowed,
    NotFound,
    Forbidden
}

public static class CrmAccess
{
    public const string AdminRole = "Admin";
    public const string ManagerRole = "Manager";
    public const string ExpertRole = "User";
    public const string ForbiddenLeadMessage = "دسترسی به این سرنخ مجاز نیست.";

    public static Guid? GetUserId(this ClaimsPrincipal user)
    {
        var value = user.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(value, out var userId) ? userId : null;
    }

    public static string GetRole(this ClaimsPrincipal user) =>
        user.FindFirst(ClaimTypes.Role)?.Value ?? string.Empty;

    public static bool IsAdmin(this ClaimsPrincipal user) =>
        string.Equals(user.GetRole(), AdminRole, StringComparison.OrdinalIgnoreCase);

    public static bool IsManager(this ClaimsPrincipal user) =>
        string.Equals(user.GetRole(), ManagerRole, StringComparison.OrdinalIgnoreCase);

    public static bool IsExpert(this ClaimsPrincipal user) =>
        string.Equals(user.GetRole(), ExpertRole, StringComparison.OrdinalIgnoreCase);

    /// <summary>
    /// Applies server-side row-level security to CRM leads:
    /// Admin sees all leads, Manager sees leads assigned to own team (same department) + own leads,
    /// Expert sees only leads assigned to themselves.
    /// </summary>
    public static async Task<IQueryable<CRMLead>> ApplyLeadAccessFilterAsync(
        this IQueryable<CRMLead> query,
        IAppDbContext db,
        ClaimsPrincipal user,
        CancellationToken ct = default)
    {
        if (user.IsAdmin())
        {
            return query;
        }

        var userId = user.GetUserId();
        if (!userId.HasValue)
        {
            return query.Where(_ => false);
        }

        if (user.IsManager())
        {
            var departmentId = await db.Users
                .Where(u => u.Id == userId.Value)
                .Select(u => u.DepartmentId)
                .FirstOrDefaultAsync(ct);

            if (departmentId.HasValue)
            {
                var dept = departmentId.Value;
                return query.Where(l =>
                    l.AssignedUserId == userId.Value ||
                    (l.AssignedUser != null && l.AssignedUser.DepartmentId == dept));
            }

            return query.Where(l => l.AssignedUserId == userId.Value);
        }

        return query.Where(l => l.AssignedUserId == userId.Value);
    }

    public static async Task<IQueryable<Guid>> GetAccessibleLeadIdsAsync(
        this IAppDbContext db,
        ClaimsPrincipal user,
        CancellationToken ct = default)
    {
        var query = await db.CRMLeads.ApplyLeadAccessFilterAsync(db, user, ct);
        return query.Select(l => l.Id);
    }

    public static async Task<LeadAccessResult> CheckLeadAccessAsync(
        this IAppDbContext db,
        ClaimsPrincipal user,
        Guid leadId,
        CancellationToken ct = default)
    {
        if (leadId == Guid.Empty)
        {
            return LeadAccessResult.NotFound;
        }

        var accessibleQuery = await db.CRMLeads.ApplyLeadAccessFilterAsync(db, user, ct);
        if (await accessibleQuery.AnyAsync(l => l.Id == leadId, ct))
        {
            return LeadAccessResult.Allowed;
        }

        var exists = await db.CRMLeads
            .IgnoreQueryFilters()
            .AnyAsync(l => l.Id == leadId && !l.IsDeleted, ct);

        return exists ? LeadAccessResult.Forbidden : LeadAccessResult.NotFound;
    }

    public static async Task<IActionResult?> EnsureLeadAccessAsync(
        this IAppDbContext db,
        ClaimsPrincipal user,
        Guid leadId,
        CancellationToken ct = default)
    {
        var result = await db.CheckLeadAccessAsync(user, leadId, ct);
        return result switch
        {
            LeadAccessResult.Allowed => null,
            LeadAccessResult.NotFound => new NotFoundResult(),
            _ => new ObjectResult(new { message = ForbiddenLeadMessage })
            {
                StatusCode = StatusCodes.Status403Forbidden
            }
        };
    }

    /// <summary>
    /// Checks whether the target user can be selected as lead assignee by the current user.
    /// Admin can assign any active user, Manager can assign team members + self,
    /// Expert can only keep/assign leads to themselves.
    /// </summary>
    public static async Task<bool> CanAssignLeadToUserAsync(
        this IAppDbContext db,
        ClaimsPrincipal user,
        Guid targetUserId,
        CancellationToken ct = default)
    {
        if (targetUserId == Guid.Empty)
        {
            return false;
        }

        var currentUserId = user.GetUserId();
        if (!currentUserId.HasValue)
        {
            return false;
        }

        var target = await db.Users
            .Where(u => u.Id == targetUserId && !u.IsDeleted)
            .Select(u => new { u.Id, u.DepartmentId, u.IsActive })
            .FirstOrDefaultAsync(ct);

        if (target == null)
        {
            return false;
        }

        if (user.IsAdmin())
        {
            return true;
        }

        if (user.IsManager())
        {
            var departmentId = await db.Users
                .Where(u => u.Id == currentUserId.Value)
                .Select(u => u.DepartmentId)
                .FirstOrDefaultAsync(ct);

            if (!departmentId.HasValue)
            {
                return target.Id == currentUserId.Value;
            }

            return target.Id == currentUserId.Value || target.DepartmentId == departmentId.Value;
        }

        return target.Id == currentUserId.Value;
    }

    /// <summary>
    /// Checks whether the current user can refer a lead they can access to the target user.
    /// Target must be an active user; Managers (with a department) are limited to their team.
    /// </summary>
    public static async Task<bool> CanReferLeadToUserAsync(
        this IAppDbContext db,
        ClaimsPrincipal user,
        Guid targetUserId,
        CancellationToken ct = default)
    {
        if (targetUserId == Guid.Empty)
        {
            return false;
        }

        var target = await db.Users
            .Where(u => u.Id == targetUserId && !u.IsDeleted)
            .Select(u => new { u.Id, u.DepartmentId, u.IsActive })
            .FirstOrDefaultAsync(ct);

        if (target == null || !target.IsActive)
        {
            return false;
        }

        if (user.IsAdmin() || user.IsExpert())
        {
            return true;
        }

        if (user.IsManager())
        {
            var currentUserId = user.GetUserId();
            if (!currentUserId.HasValue)
            {
                return false;
            }

            var departmentId = await db.Users
                .Where(u => u.Id == currentUserId.Value)
                .Select(u => u.DepartmentId)
                .FirstOrDefaultAsync(ct);

            if (!departmentId.HasValue)
            {
                return target.Id == currentUserId.Value;
            }

            return target.Id == currentUserId.Value || target.DepartmentId == departmentId.Value;
        }

        return false;
    }
}
