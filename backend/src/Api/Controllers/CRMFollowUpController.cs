using CRM.Api.Projections;
using CRM.Api.Security;
using CRM.Application.Features.CRM.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using CRM.Domain.Enums;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-follow-ups")]
[Authorize]
public class CRMFollowUpController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateCRMFollowUpRequest> _createValidator;
    private readonly IValidator<CompleteCRMFollowUpRequest> _completeValidator;
    private readonly IValidator<RescheduleCRMFollowUpRequest> _rescheduleValidator;
    private readonly IValidator<UpdateCRMFollowUpRequest> _updateValidator;

    public CRMFollowUpController(
        IAppDbContext db,
        IValidator<CreateCRMFollowUpRequest> createValidator,
        IValidator<CompleteCRMFollowUpRequest> completeValidator,
        IValidator<RescheduleCRMFollowUpRequest> rescheduleValidator,
        IValidator<UpdateCRMFollowUpRequest> updateValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _completeValidator = completeValidator;
        _rescheduleValidator = rescheduleValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? leadId,
        [FromQuery] Guid? assignedUserId,
        [FromQuery] FollowUpStatus? status,
        CancellationToken ct)
    {
        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMFollowUps
            .AsNoTracking()
            .Where(f => accessibleLeadIds.Contains(f.CRMLeadId));

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(f => f.CRMLeadId == leadId.Value);
        }
        if (assignedUserId.HasValue && assignedUserId != Guid.Empty)
        {
            query = query.Where(f => f.AssignedUserId == assignedUserId.Value);
        }
        if (status.HasValue)
        {
            query = query.Where(f => f.Status == status.Value);
        }

        var items = await query
            .OrderBy(f => f.ScheduledAt)
            .ThenBy(f => f.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("worktable")]
    public async Task<IActionResult> GetWorktable(
        [FromQuery] string? tab = "today",
        [FromQuery] Guid? assignedUserId = null,
        [FromQuery] Guid? departmentId = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
    {
        if (page < 1) page = 1;
        if (pageSize < 1) pageSize = 20;
        if (pageSize > 200) pageSize = 200;

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMFollowUps
            .AsNoTracking()
            .Where(f => accessibleLeadIds.Contains(f.CRMLeadId));

        if (assignedUserId.HasValue && assignedUserId != Guid.Empty)
        {
            query = query.Where(f => f.AssignedUserId == assignedUserId.Value || f.CRMLead.AssignedUserId == assignedUserId.Value);
        }
        if (departmentId.HasValue && departmentId != Guid.Empty)
        {
            query = query.Where(f =>
                (f.AssignedUser != null && f.AssignedUser.DepartmentId == departmentId.Value) ||
                (f.CRMLead.AssignedUser != null && f.CRMLead.AssignedUser.DepartmentId == departmentId.Value));
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(f =>
                f.CRMLead.Organization.Name.Contains(term) ||
                f.CRMLead.Code.Contains(term) ||
                (f.Notes != null && f.Notes.Contains(term)));
        }

        var today = DateTime.UtcNow.Date;

        var todayQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date == today);
        var overdueQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date < today);
        var futureQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date > today);
        var completedQuery = query.Where(f => f.Status == FollowUpStatus.Completed);

        var todayCount = await todayQuery.CountAsync(ct);
        var overdueCount = await overdueQuery.CountAsync(ct);
        var futureCount = await futureQuery.CountAsync(ct);
        var completedCount = await completedQuery.CountAsync(ct);

        var activeQuery = tab?.ToLowerInvariant() switch
        {
            "overdue" => overdueQuery,
            "future" => futureQuery,
            "completed" => completedQuery,
            _ => todayQuery
        };

        var totalCount = await activeQuery.CountAsync(ct);

        var items = await activeQuery
            .OrderBy(f => f.ScheduledAt)
            .ThenBy(f => f.Id)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(f => new
            {
                f.Id,
                f.CreatedAt,
                f.CRMLeadId,
                CRMLeadCode = f.CRMLead.Code,
                OrganizationName = f.CRMLead.Organization.Name,
                f.SequenceNumber,
                f.ScheduledAt,
                f.CompletedAt,
                f.FollowUpResultId,
                FollowUpResultName = f.FollowUpResult != null ? f.FollowUpResult.Name : string.Empty,
                f.Status,
                f.Notes,
                f.AssignedUserId,
                AssignedUserName = f.AssignedUser != null ? f.AssignedUser.Username : null,
                OverdueDays = f.Status == FollowUpStatus.Open && f.ScheduledAt.Date < today
                    ? (int)(today - f.ScheduledAt.Date).TotalDays
                    : 0
            })
            .ToListAsync(ct);

        return Ok(new
        {
            TodayCount = todayCount,
            OverdueCount = overdueCount,
            FutureCount = futureCount,
            CompletedCount = completedCount,
            Items = items,
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        });
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await _db.CRMFollowUps
            .AsNoTracking()
            .Where(x => x.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);

        if (item == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, item.CRMLeadId, ct);
        if (access != null) return access;
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMFollowUpRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var access = await _db.EnsureLeadAccessAsync(User, request.CRMLeadId, ct);
        if (access != null) return access;

        var lead = await _db.CRMLeads
            .Where(l => l.Id == request.CRMLeadId)
            .Select(l => new { l.Id, l.AssignedUserId })
            .FirstOrDefaultAsync(ct);
        if (lead == null) return BadRequest(new { message = "مشتری یافت نشد." });

        var currentUserId = User.GetUserId();
        var assignedUserId = request.AssignedUserId ?? lead.AssignedUserId;
        if (User.IsExpert())
        {
            if (request.AssignedUserId.HasValue &&
                request.AssignedUserId.Value != Guid.Empty &&
                request.AssignedUserId.Value != currentUserId)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "کارشناس فروش فقط می‌تواند پیگیری را برای خود ثبت کند."
                });
            }
            assignedUserId = currentUserId ?? assignedUserId;
        }
        else if (assignedUserId.HasValue)
        {
            var assignedUserExists = await _db.Users.AnyAsync(u => u.Id == assignedUserId.Value && !u.IsDeleted, ct);
            if (!assignedUserExists)
            {
                return BadRequest(new { message = "کارشناس مسئول پیگیری یافت نشد." });
            }
        }

        var maxSeq = await _db.CRMFollowUps
            .Where(f => f.CRMLeadId == request.CRMLeadId)
            .Select(f => (int?)f.SequenceNumber)
            .MaxAsync(ct) ?? 0;

        var defaultResult = await _db.FollowUpResults
            .OrderBy(r => r.Id)
            .FirstOrDefaultAsync(ct);
        if (defaultResult == null) return BadRequest(new { message = "هیچ نتیجه پیگیری تعریف نشده است." });

        var followUp = new CRMFollowUp
        {
            CRMLeadId = request.CRMLeadId,
            SequenceNumber = maxSeq + 1,
            ScheduledAt = request.ScheduledAt,
            Status = FollowUpStatus.Open,
            FollowUpResultId = defaultResult.Id,
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            AssignedUserId = assignedUserId
        };

        _db.CRMFollowUps.Add(followUp);
        await _db.SaveChangesAsync(ct);

        return CreatedAtAction(nameof(GetById), new { id = followUp.Id }, new { followUp.Id, followUp.SequenceNumber });
    }

    [HttpPost("{id}/complete")]
    public async Task<IActionResult> Complete(Guid id, CompleteCRMFollowUpRequest request, CancellationToken ct)
    {
        var validation = await _completeValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var followUp = await _db.CRMFollowUps.FirstOrDefaultAsync(f => f.Id == id, ct);
        if (followUp == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, followUp.CRMLeadId, ct);
        if (access != null) return access;

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه پیگیری یافت نشد." });

        followUp.CompletedAt = request.CompletedAt;
        followUp.FollowUpResultId = request.FollowUpResultId;
        followUp.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
        followUp.Status = FollowUpStatus.Completed;

        if (request.ScheduleNext && request.NextScheduledAt.HasValue)
        {
            var maxSeq = await _db.CRMFollowUps
                .Where(f => f.CRMLeadId == followUp.CRMLeadId)
                .Select(f => (int?)f.SequenceNumber)
                .MaxAsync(ct) ?? 0;

            var nextFollowUp = new CRMFollowUp
            {
                CRMLeadId = followUp.CRMLeadId,
                SequenceNumber = maxSeq + 1,
                ScheduledAt = request.NextScheduledAt.Value,
                Status = FollowUpStatus.Open,
                FollowUpResultId = request.FollowUpResultId,
                Notes = string.IsNullOrWhiteSpace(request.NextNotes) ? null : request.NextNotes.Trim(),
                AssignedUserId = followUp.AssignedUserId
            };

            _db.CRMFollowUps.Add(nextFollowUp);
        }

        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "نتیجه پیگیری با موفقیت ثبت شد." });
    }

    [HttpPut("{id}/reschedule")]
    public async Task<IActionResult> Reschedule(Guid id, RescheduleCRMFollowUpRequest request, CancellationToken ct)
    {
        var validation = await _rescheduleValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var followUp = await _db.CRMFollowUps.FirstOrDefaultAsync(f => f.Id == id, ct);
        if (followUp == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, followUp.CRMLeadId, ct);
        if (access != null) return access;

        followUp.ScheduledAt = request.ScheduledAt;
        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "زمان پیگیری تغییر یافت." });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateCRMFollowUpRequest request, CancellationToken ct)
    {
        if (id != request.Id) return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var followUp = await _db.CRMFollowUps.FirstOrDefaultAsync(f => f.Id == id, ct);
        if (followUp == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, followUp.CRMLeadId, ct);
        if (access != null) return access;

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه پیگیری یافت نشد." });

        if (request.AssignedUserId.HasValue)
        {
            if (User.IsExpert() &&
                request.AssignedUserId.Value != Guid.Empty &&
                request.AssignedUserId.Value != User.GetUserId())
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "کارشناس فروش فقط می‌تواند پیگیری را به خود اختصاص دهد."
                });
            }

            var assignedUserExists = await _db.Users.AnyAsync(
                u => u.Id == request.AssignedUserId.Value && !u.IsDeleted,
                ct);
            if (!assignedUserExists)
            {
                return BadRequest(new { message = "کارشناس مسئول پیگیری یافت نشد." });
            }
        }

        followUp.ScheduledAt = request.ScheduledAt;
        followUp.CompletedAt = request.CompletedAt;
        followUp.FollowUpResultId = request.FollowUpResultId;
        followUp.Status = request.Status;
        followUp.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();
        followUp.AssignedUserId = request.AssignedUserId;

        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "پیگیری با موفقیت ویرایش شد." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var followUp = await _db.CRMFollowUps.FirstOrDefaultAsync(f => f.Id == id, ct);
        if (followUp == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, followUp.CRMLeadId, ct);
        if (access != null) return access;

        followUp.IsDeleted = true;
        followUp.DeletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "پیگیری با موفقیت حذف شد." });
    }
}
