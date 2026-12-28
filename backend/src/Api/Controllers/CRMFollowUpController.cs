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
    public async Task<IActionResult> GetAll([FromQuery] Guid? leadId, [FromQuery] Guid? assignedUserId, [FromQuery] FollowUpStatus? status)
    {
        var query = _db.CRMFollowUps
            .Include(f => f.CRMLead)
                .ThenInclude(l => l.Organization)
            .Include(f => f.FollowUpResult)
            .Include(f => f.AssignedUser)
            .AsQueryable();

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(f => f.CRMLeadId == leadId);
        }
        if (assignedUserId.HasValue && assignedUserId != Guid.Empty)
        {
            query = query.Where(f => f.AssignedUserId == assignedUserId);
        }
        if (status.HasValue)
        {
            query = query.Where(f => f.Status == status);
        }

        var items = await query
            .OrderBy(f => f.ScheduledAt)
            .Select(f => new CRMFollowUpDto
            {
                Id = f.Id,
                CreatedAt = f.CreatedAt,
                CRMLeadId = f.CRMLeadId,
                CRMLeadCode = f.CRMLead.Code,
                OrganizationName = f.CRMLead.Organization.Name,
                SequenceNumber = f.SequenceNumber,
                ScheduledAt = f.ScheduledAt,
                CompletedAt = f.CompletedAt,
                FollowUpResultId = f.FollowUpResultId,
                FollowUpResultName = f.FollowUpResult != null ? f.FollowUpResult.Name : string.Empty,
                Status = f.Status,
                Notes = f.Notes,
                AssignedUserId = f.AssignedUserId,
                AssignedUserName = f.AssignedUser != null ? f.AssignedUser.Username : null
            })
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("worktable")]
    public async Task<IActionResult> GetWorktable(
        [FromQuery] string? tab = "today",
        [FromQuery] Guid? assignedUserId = null,
        [FromQuery] Guid? departmentId = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var currentUserId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);
        var userRole = User.FindFirst(System.Security.Claims.ClaimTypes.Role)?.Value;
        bool isExpert = userRole == "Expert";

        var query = _db.CRMFollowUps
            .Include(f => f.CRMLead)
                .ThenInclude(l => l.Organization)
            .Include(f => f.CRMLead)
                .ThenInclude(l => l.AssignedUser)
            .Include(f => f.FollowUpResult)
            .Include(f => f.AssignedUser)
            .AsQueryable();

        if (isExpert)
        {
            query = query.Where(f => f.AssignedUserId == currentUserId || f.CRMLead.AssignedUserId == currentUserId);
        }
        else
        {
            if (assignedUserId.HasValue && assignedUserId != Guid.Empty)
            {
                query = query.Where(f => f.AssignedUserId == assignedUserId || f.CRMLead.AssignedUserId == assignedUserId);
            }
            if (departmentId.HasValue && departmentId != Guid.Empty)
            {
                query = query.Where(f => (f.AssignedUser != null && f.AssignedUser.DepartmentId == departmentId) || (f.CRMLead.AssignedUser != null && f.CRMLead.AssignedUser.DepartmentId == departmentId));
            }
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(f => f.CRMLead.Organization.Name.Contains(search) || f.CRMLead.Code.Contains(search) || (f.Notes != null && f.Notes.Contains(search)));
        }

        var today = DateTime.UtcNow.Date;

        var todayQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date == today);
        var overdueQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date < today);
        var futureQuery = query.Where(f => f.Status == FollowUpStatus.Open && f.ScheduledAt.Date > today);
        var completedQuery = query.Where(f => f.Status == FollowUpStatus.Completed);

        int todayCount = await todayQuery.CountAsync();
        int overdueCount = await overdueQuery.CountAsync();
        int futureCount = await futureQuery.CountAsync();
        int completedCount = await completedQuery.CountAsync();

        var activeQuery = tab?.ToLower() switch
        {
            "overdue" => overdueQuery,
            "future" => futureQuery,
            "completed" => completedQuery,
            _ => todayQuery
        };

        int totalCount = await activeQuery.CountAsync();

        var items = await activeQuery
            .OrderBy(f => f.ScheduledAt)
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
                OverdueDays = f.Status == FollowUpStatus.Open && f.ScheduledAt.Date < today ? (int)(today - f.ScheduledAt.Date).TotalDays : 0
            })
            .ToListAsync();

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
    public async Task<IActionResult> GetById(Guid id)
    {
        var f = await _db.CRMFollowUps
            .Include(f => f.CRMLead)
                .ThenInclude(l => l.Organization)
            .Include(f => f.FollowUpResult)
            .Include(f => f.AssignedUser)
            .Where(x => x.Id == id)
            .Select(f => new CRMFollowUpDto
            {
                Id = f.Id,
                CreatedAt = f.CreatedAt,
                CRMLeadId = f.CRMLeadId,
                CRMLeadCode = f.CRMLead.Code,
                OrganizationName = f.CRMLead.Organization.Name,
                SequenceNumber = f.SequenceNumber,
                ScheduledAt = f.ScheduledAt,
                CompletedAt = f.CompletedAt,
                FollowUpResultId = f.FollowUpResultId,
                FollowUpResultName = f.FollowUpResult != null ? f.FollowUpResult.Name : string.Empty,
                Status = f.Status,
                Notes = f.Notes,
                AssignedUserId = f.AssignedUserId,
                AssignedUserName = f.AssignedUser != null ? f.AssignedUser.Username : null
            })
            .FirstOrDefaultAsync();

        if (f == null) return NotFound();
        return Ok(f);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMFollowUpRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var lead = await _db.CRMLeads.FindAsync(new object[] { request.CRMLeadId }, ct);
        if (lead == null) return BadRequest(new { message = "مشتری یافت نشد." });

        // Calculate sequence number (max + 1)
        int maxSeq = await _db.CRMFollowUps
            .Where(f => f.CRMLeadId == request.CRMLeadId && !f.IsDeleted)
            .Select(f => (int?)f.SequenceNumber)
            .MaxAsync(ct) ?? 0;

        var assignedUserId = request.AssignedUserId ?? lead.AssignedUserId;

        // Default follow up result (get first or create placeholder if none exists, or require one if completing. For opening, FollowUpResultId might be dummy/default if not completed yet, but entity requires FollowUpResultId. Let's check FollowUpResult table).
        var defaultResult = await _db.FollowUpResults.OrderBy(r => r.Id).FirstOrDefaultAsync(ct);
        if (defaultResult == null) return BadRequest(new { message = "هیچ نتیجه پیگیری تعریف نشده است." });

        var followUp = new CRMFollowUp
        {
            CRMLeadId = request.CRMLeadId,
            SequenceNumber = maxSeq + 1,
            ScheduledAt = request.ScheduledAt,
            Status = FollowUpStatus.Open,
            FollowUpResultId = defaultResult.Id,
            Notes = request.Notes,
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

        var followUp = await _db.CRMFollowUps.FindAsync(new object[] { id }, ct);
        if (followUp == null) return NotFound();

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه پیگیری یافت نشد." });

        followUp.CompletedAt = request.CompletedAt;
        followUp.FollowUpResultId = request.FollowUpResultId;
        followUp.Notes = request.Notes;
        followUp.Status = FollowUpStatus.Completed;

        // If optional schedule next is requested
        if (request.ScheduleNext && request.NextScheduledAt.HasValue)
        {
            int maxSeq = await _db.CRMFollowUps
                .Where(f => f.CRMLeadId == followUp.CRMLeadId && !f.IsDeleted)
                .Select(f => (int?)f.SequenceNumber)
                .MaxAsync(ct) ?? 0;

            var nextFollowUp = new CRMFollowUp
            {
                CRMLeadId = followUp.CRMLeadId,
                SequenceNumber = maxSeq + 1,
                ScheduledAt = request.NextScheduledAt.Value,
                Status = FollowUpStatus.Open,
                FollowUpResultId = request.FollowUpResultId,
                Notes = request.NextNotes,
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

        var followUp = await _db.CRMFollowUps.FindAsync(new object[] { id }, ct);
        if (followUp == null) return NotFound();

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

        var followUp = await _db.CRMFollowUps.FindAsync(new object[] { id }, ct);
        if (followUp == null) return NotFound();

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه پیگیری یافت نشد." });

        followUp.ScheduledAt = request.ScheduledAt;
        followUp.CompletedAt = request.CompletedAt;
        followUp.FollowUpResultId = request.FollowUpResultId;
        followUp.Status = request.Status;
        followUp.Notes = request.Notes;
        followUp.AssignedUserId = request.AssignedUserId;

        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "پیگیری با موفقیت ویرایش شد." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var followUp = await _db.CRMFollowUps.FindAsync(new object[] { id }, ct);
        if (followUp == null) return NotFound();

        followUp.IsDeleted = true;
        followUp.DeletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);

        return Ok(new { message = "پیگیری با موفقیت حذف شد." });
    }
}
