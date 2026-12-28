using CRM.Api.Projections;
using CRM.Api.Security;
using CRM.Application.Features.CRM.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using CRM.Domain.Enums;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-demo-meetings")]
[Authorize]
public class CRMDemoMeetingController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateCRMDemoMeetingRequest> _createValidator;
    private readonly IValidator<UpdateCRMDemoMeetingRequest> _updateValidator;
    private readonly IValidator<RecordCRMDemoMeetingResultRequest> _resultValidator;
    private readonly IValidator<RescheduleCRMDemoMeetingRequest> _rescheduleValidator;
    private readonly IValidator<CancelCRMDemoMeetingRequest> _cancelValidator;

    public CRMDemoMeetingController(
        IAppDbContext db,
        IValidator<CreateCRMDemoMeetingRequest> createValidator,
        IValidator<UpdateCRMDemoMeetingRequest> updateValidator,
        IValidator<RecordCRMDemoMeetingResultRequest> resultValidator,
        IValidator<RescheduleCRMDemoMeetingRequest> rescheduleValidator,
        IValidator<CancelCRMDemoMeetingRequest> cancelValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _resultValidator = resultValidator;
        _rescheduleValidator = rescheduleValidator;
        _cancelValidator = cancelValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? leadId,
        [FromQuery] Guid? presenterUserId,
        [FromQuery] Guid? organizationAgentId,
        [FromQuery] DemoMeetingStatus? status,
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] string? search,
        CancellationToken ct)
    {
        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => accessibleLeadIds.Contains(d.CRMLeadId));

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(d => d.CRMLeadId == leadId.Value);
        }
        if (presenterUserId.HasValue && presenterUserId != Guid.Empty)
        {
            query = query.Where(d => d.PresenterUserId == presenterUserId.Value);
        }
        if (organizationAgentId.HasValue && organizationAgentId != Guid.Empty)
        {
            query = query.Where(d => d.OrganizationAgentId == organizationAgentId.Value);
        }
        if (status.HasValue)
        {
            query = query.Where(d => d.Status == status.Value);
        }
        if (from.HasValue)
        {
            query = query.Where(d => d.MeetingAt >= from.Value);
        }
        if (to.HasValue)
        {
            query = query.Where(d => d.MeetingAt <= to.Value);
        }
        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = search.Trim();
            query = query.Where(d =>
                d.CRMLead.Organization.Name.Contains(term) ||
                d.CRMLead.Code.Contains(term) ||
                (d.Notes != null && d.Notes.Contains(term)) ||
                (d.Result != null && d.Result.Contains(term)));
        }

        var items = await query
            .OrderByDescending(d => d.MeetingAt)
            .ThenBy(d => d.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    /// <summary>
    /// Calendar view source: returns meetings within the requested date range sorted chronologically
    /// so overlapping/conflicting meetings can be displayed on weekly/monthly calendars.
    /// </summary>
    [HttpGet("calendar")]
    public async Task<IActionResult> GetCalendar(
        [FromQuery] DateTime? from,
        [FromQuery] DateTime? to,
        [FromQuery] Guid? presenterUserId,
        [FromQuery] Guid? leadId,
        [FromQuery] DemoMeetingStatus? status,
        CancellationToken ct)
    {
        var start = from ?? DateTime.UtcNow.Date.AddDays(-30);
        var end = to ?? start.AddDays(60);
        if (end < start)
        {
            return BadRequest(new { message = "بازه تاریخ نامعتبر است." });
        }

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => accessibleLeadIds.Contains(d.CRMLeadId))
            .Where(d => d.MeetingAt >= start && d.MeetingAt <= end);

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(d => d.CRMLeadId == leadId.Value);
        }
        if (presenterUserId.HasValue && presenterUserId != Guid.Empty)
        {
            query = query.Where(d => d.PresenterUserId == presenterUserId.Value);
        }
        if (status.HasValue)
        {
            query = query.Where(d => d.Status == status.Value);
        }

        var items = await query
            .OrderBy(d => d.MeetingAt)
            .ThenBy(d => d.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => d.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);
        if (item == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, item.CRMLeadId, ct);
        if (access != null) return access;
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMDemoMeetingRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var access = await _db.EnsureLeadAccessAsync(User, request.CRMLeadId, ct);
        if (access != null) return access;

        var lead = await _db.CRMLeads
            .Where(l => l.Id == request.CRMLeadId)
            .Select(l => new { l.Id, l.OrganizationId, l.AgentId })
            .FirstOrDefaultAsync(ct);
        if (lead == null) return NotFound();

        var agentId = NormalizeId(request.OrganizationAgentId) ?? lead.AgentId;
        var agentError = await ValidateAgentAsync(agentId, lead.OrganizationId, ct);
        if (agentError != null) return BadRequest(new { message = agentError });

        var presenterId = NormalizeId(request.PresenterUserId);
        var presenterError = await ValidatePresenterAsync(presenterId, ct);
        if (presenterError != null) return BadRequest(new { message = presenterError });

        var meeting = new CRMDemoMeeting
        {
            CRMLeadId = lead.Id,
            OrganizationAgentId = agentId,
            MeetingAt = request.MeetingAt,
            PresenterUserId = presenterId,
            Status = request.Status,
            Result = NormalizeOptional(request.Result),
            Notes = NormalizeOptional(request.Notes)
        };

        _db.CRMDemoMeetings.Add(meeting);
        await _db.SaveChangesAsync(ct);

        var dto = await GetMeetingDtoAsync(meeting.Id, ct);
        return CreatedAtAction(nameof(GetById), new { id = meeting.Id }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateCRMDemoMeetingRequest request, CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var meeting = await _db.CRMDemoMeetings.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (meeting == null) return NotFound();

        var existingAccess = await _db.EnsureLeadAccessAsync(User, meeting.CRMLeadId, ct);
        if (existingAccess != null) return existingAccess;

        if (request.CRMLeadId != meeting.CRMLeadId)
        {
            var targetAccess = await _db.EnsureLeadAccessAsync(User, request.CRMLeadId, ct);
            if (targetAccess != null) return targetAccess;
        }

        var lead = await _db.CRMLeads
            .Where(l => l.Id == request.CRMLeadId)
            .Select(l => new { l.Id, l.OrganizationId, l.AgentId })
            .FirstOrDefaultAsync(ct);
        if (lead == null) return BadRequest(new { message = "سرنخ انتخاب‌شده یافت نشد." });

        var agentId = NormalizeId(request.OrganizationAgentId) ?? lead.AgentId;
        var agentError = await ValidateAgentAsync(agentId, lead.OrganizationId, ct);
        if (agentError != null) return BadRequest(new { message = agentError });

        var presenterId = NormalizeId(request.PresenterUserId);
        var presenterError = await ValidatePresenterAsync(presenterId, ct);
        if (presenterError != null) return BadRequest(new { message = presenterError });

        meeting.CRMLeadId = lead.Id;
        meeting.OrganizationAgentId = agentId;
        meeting.MeetingAt = request.MeetingAt;
        meeting.PresenterUserId = presenterId;
        meeting.Status = request.Status;
        meeting.Result = NormalizeOptional(request.Result);
        meeting.Notes = NormalizeOptional(request.Notes);

        await _db.SaveChangesAsync(ct);

        var dto = await GetMeetingDtoAsync(meeting.Id, ct);
        return Ok(dto);
    }

    /// <summary>
    /// Records the demo meeting outcome: Completed (برگزار شد), NoShow (عدم حضور) or Cancelled (لغو شد).
    /// </summary>
    [HttpPost("{id}/result")]
    [HttpPut("{id}/result")]
    public async Task<IActionResult> RecordResult(Guid id, RecordCRMDemoMeetingResultRequest request, CancellationToken ct)
    {
        var validation = await _resultValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var meeting = await _db.CRMDemoMeetings.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (meeting == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, meeting.CRMLeadId, ct);
        if (access != null) return access;

        meeting.Status = request.Status;
        if (request.Result != null)
        {
            meeting.Result = NormalizeOptional(request.Result);
        }
        if (request.Notes != null)
        {
            meeting.Notes = NormalizeOptional(request.Notes);
        }

        await _db.SaveChangesAsync(ct);

        var dto = await GetMeetingDtoAsync(meeting.Id, ct);
        return Ok(dto);
    }

    [HttpPut("{id}/reschedule")]
    public async Task<IActionResult> Reschedule(Guid id, RescheduleCRMDemoMeetingRequest request, CancellationToken ct)
    {
        var validation = await _rescheduleValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var meeting = await _db.CRMDemoMeetings.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (meeting == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, meeting.CRMLeadId, ct);
        if (access != null) return access;

        if (meeting.Status != DemoMeetingStatus.Scheduled)
        {
            return BadRequest(new { message = "فقط جلسات زمان‌بندی‌شده قابل تغییر زمان هستند." });
        }

        meeting.MeetingAt = request.MeetingAt;
        await _db.SaveChangesAsync(ct);

        var dto = await GetMeetingDtoAsync(meeting.Id, ct);
        return Ok(dto);
    }

    [HttpPost("{id}/cancel")]
    [HttpPut("{id}/cancel")]
    public async Task<IActionResult> Cancel(
        Guid id,
        [FromBody(EmptyBodyBehavior = EmptyBodyBehavior.Allow)] CancelCRMDemoMeetingRequest? request,
        CancellationToken ct)
    {
        if (request != null)
        {
            var validation = await _cancelValidator.ValidateAsync(request, ct);
            if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));
        }

        var meeting = await _db.CRMDemoMeetings.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (meeting == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, meeting.CRMLeadId, ct);
        if (access != null) return access;

        if (meeting.Status == DemoMeetingStatus.Cancelled)
        {
            var alreadyCancelled = await GetMeetingDtoAsync(meeting.Id, ct);
            return Ok(alreadyCancelled);
        }

        if (meeting.Status is DemoMeetingStatus.Completed or DemoMeetingStatus.NoShow)
        {
            return BadRequest(new { message = "جلسه برگزارشده یا عدم حضور قابل لغو نیست." });
        }

        meeting.Status = DemoMeetingStatus.Cancelled;
        if (request != null)
        {
            if (!string.IsNullOrWhiteSpace(request.Reason))
            {
                meeting.Result = request.Reason.Trim();
            }
            if (!string.IsNullOrWhiteSpace(request.Notes))
            {
                meeting.Notes = request.Notes.Trim();
            }
        }

        await _db.SaveChangesAsync(ct);

        var dto = await GetMeetingDtoAsync(meeting.Id, ct);
        return Ok(dto);
    }

    private async Task<string?> ValidateAgentAsync(Guid? agentId, Guid organizationId, CancellationToken ct)
    {
        if (!agentId.HasValue) return null;

        var agent = await _db.OrganizationAgents
            .Where(a => a.Id == agentId.Value)
            .Select(a => new { a.Id, a.OrganizationId })
            .FirstOrDefaultAsync(ct);

        if (agent == null) return "نماینده سازمان یافت نشد.";
        if (agent.OrganizationId != organizationId)
            return "نماینده انتخاب‌شده متعلق به سازمان این سرنخ نیست.";
        return null;
    }

    private async Task<string?> ValidatePresenterAsync(Guid? presenterUserId, CancellationToken ct)
    {
        if (!presenterUserId.HasValue) return null;

        var exists = await _db.Users.AnyAsync(u => u.Id == presenterUserId.Value, ct);
        return exists ? null : "کارشناس ارائه‌دهنده یافت نشد.";
    }

    private async Task<CRMDemoMeetingDto?> GetMeetingDtoAsync(Guid id, CancellationToken ct)
    {
        return await _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => d.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);
    }

    private static Guid? NormalizeId(Guid? id) =>
        id.HasValue && id.Value != Guid.Empty ? id : null;

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
