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
[Route("api/crm-leads")]
[Authorize]
public class CRMLeadController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateCRMLeadRequest> _createValidator;
    private readonly IValidator<UpdateCRMLeadRequest> _updateValidator;
    private readonly IValidator<ChangeLeadStatusRequest> _changeStatusValidator;

    public CRMLeadController(
        IAppDbContext db,
        IValidator<CreateCRMLeadRequest> createValidator,
        IValidator<UpdateCRMLeadRequest> updateValidator,
        IValidator<ChangeLeadStatusRequest> changeStatusValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
        _changeStatusValidator = changeStatusValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, User, ct);

        var items = await query
            .OrderByDescending(l => l.CreatedAt)
            .ThenByDescending(l => l.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var query = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, User, ct);

        var item = await query.Where(l => l.Id == id).ToDto().FirstOrDefaultAsync(ct);
        if (item != null)
        {
            return Ok(item);
        }

        var access = await _db.CheckLeadAccessAsync(User, id, ct);
        if (access == LeadAccessResult.Forbidden)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = CrmAccess.ForbiddenLeadMessage });
        }

        return NotFound();
    }

    /// <summary>
    /// Comprehensive 360-degree lead profile: summary, marketing/organization info,
    /// contacts, follow-ups, demo meetings, assignments, status history and unified timeline.
    /// All data is read from normalized tables (no duplicated storage) with indexed projections.
    /// </summary>
    [HttpGet("{id}/360")]
    [HttpGet("{id}/overview")]
    public async Task<IActionResult> Get360(Guid id, CancellationToken ct)
    {
        var accessibleLeads = await _db.CRMLeads
            .AsNoTracking()
            .ApplyLeadAccessFilterAsync(_db, User, ct);

        var lead = await accessibleLeads
            .Where(l => l.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);

        if (lead == null)
        {
            var access = await _db.CheckLeadAccessAsync(User, id, ct);
            if (access == LeadAccessResult.Forbidden)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = CrmAccess.ForbiddenLeadMessage });
            }

            return NotFound();
        }

        var contacts = await _db.CRMContacts
            .AsNoTracking()
            .Where(c => c.CRMLeadId == id)
            .OrderByDescending(c => c.ContactAt)
            .ToDto()
            .ToListAsync(ct);

        var followUps = await _db.CRMFollowUps
            .AsNoTracking()
            .Where(f => f.CRMLeadId == id)
            .OrderBy(f => f.SequenceNumber)
            .ToDto()
            .ToListAsync(ct);

        var demoMeetings = await _db.CRMDemoMeetings
            .AsNoTracking()
            .Where(d => d.CRMLeadId == id)
            .OrderByDescending(d => d.MeetingAt)
            .ToDto()
            .ToListAsync(ct);

        var assignments = await _db.CRMLeadAssignments
            .AsNoTracking()
            .Where(a => a.CRMLeadId == id)
            .OrderByDescending(a => a.AssignedAt)
            .ToDto()
            .ToListAsync(ct);

        var statusHistory = await _db.CRMStatusHistories
            .AsNoTracking()
            .Where(h => h.CRMLeadId == id)
            .OrderByDescending(h => h.ChangedAt)
            .ToDto()
            .ToListAsync(ct);

        var timeline = BuildTimeline(lead, contacts, followUps, demoMeetings, assignments, statusHistory);

        return Ok(new CRMLead360Dto
        {
            Lead = lead,
            Contacts = contacts,
            FollowUps = followUps,
            DemoMeetings = demoMeetings,
            Assignments = assignments,
            StatusHistory = statusHistory,
            Timeline = timeline
        });
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMLeadRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var currentUserId = User.GetUserId();
        var agentId = NormalizeId(request.AgentId);
        var currentSoftwareId = NormalizeId(request.CurrentSoftwareId);
        var assignedUserId = NormalizeId(request.AssignedUserId);
        var lossReasonId = NormalizeId(request.LossReasonId);
        var requestedStatusId = NormalizeId(request.StatusId);

        if (!currentUserId.HasValue)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "کاربر جاری شناسایی نشد." });
        }

        if (User.IsExpert())
        {
            if (assignedUserId.HasValue && assignedUserId.Value != currentUserId.Value)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "کارشناس فروش فقط می‌تواند سرنخ را به خودش تخصیص دهد."
                });
            }
            assignedUserId = currentUserId;
        }
        else if (User.IsManager())
        {
            if (assignedUserId.HasValue)
            {
                if (!await _db.CanAssignLeadToUserAsync(User, assignedUserId.Value, ct))
                {
                    return StatusCode(StatusCodes.Status403Forbidden, new
                    {
                        message = "امکان تخصیص سرنخ به این کارشناس برای شما وجود ندارد."
                    });
                }
            }
            else
            {
                assignedUserId = currentUserId;
            }
        }

        var referenceError = await ValidateLeadReferencesAsync(
            request.OrganizationId,
            agentId,
            request.LeadSourceId,
            currentSoftwareId,
            assignedUserId,
            lossReasonId,
            ct);
        if (referenceError != null) return BadRequest(new { message = referenceError });

        CRMStatus? status;
        if (requestedStatusId.HasValue)
        {
            status = await _db.CRMStatuses
                .FirstOrDefaultAsync(s => s.Id == requestedStatusId.Value, ct);
            if (status == null)
                return BadRequest(new { message = "وضعیت انتخاب‌شده یافت نشد." });
        }
        else
        {
            status = await _db.CRMStatuses
                .OrderBy(s => s.SortOrder)
                .ThenBy(s => s.Name)
                .FirstOrDefaultAsync(ct);
            if (status == null)
                return BadRequest(new { message = "هیچ وضعیتی تعریف نشده است." });
        }

        var failureRuleError = ValidateFailureStatusRule(status, lossReasonId);
        if (failureRuleError != null) return BadRequest(new { message = failureRuleError });
        if (!IsFailureStatus(status))
        {
            lossReasonId = null;
        }

        string code;
        if (string.IsNullOrWhiteSpace(request.Code))
        {
            code = await GenerateLeadCodeAsync(ct);
        }
        else
        {
            code = request.Code.Trim();
            var duplicateCode = await _db.CRMLeads
                .IgnoreQueryFilters()
                .AnyAsync(l => l.Code == code, ct);
            if (duplicateCode)
                return Conflict(new { message = "کدی با این مقدار قبلاً ثبت شده است." });
        }

        var lead = new CRMLead
        {
            Code = code,
            OrganizationId = request.OrganizationId,
            AgentId = agentId,
            LeadSourceId = request.LeadSourceId,
            Temperature = request.Temperature,
            ExpertCount = request.ExpertCount,
            DataVolume = NormalizeOptional(request.DataVolume),
            CurrentSoftwareId = currentSoftwareId,
            AssignedUserId = assignedUserId,
            CreatedByUserId = currentUserId.Value,
            StatusId = status.Id,
            LossReasonId = lossReasonId,
            StatusDescription = NormalizeOptional(request.StatusDescription)
        };

        _db.CRMLeads.Add(lead);
        _db.CRMStatusHistories.Add(new CRMStatusHistory
        {
            CRMLeadId = lead.Id,
            FromStatusId = status.Id,
            ToStatusId = status.Id,
            LossReasonId = lossReasonId,
            Reason = "ایجاد سرنخ",
            ChangedByUserId = currentUserId,
            ChangedAt = DateTime.UtcNow
        });

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "ثبت سرنخ با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });
        }

        var dto = await GetLeadDtoAsync(lead.Id, ct);
        return CreatedAtAction(nameof(GetById), new { id = lead.Id }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateCRMLeadRequest request, CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var accessibleLeads = await _db.CRMLeads.ApplyLeadAccessFilterAsync(_db, User, ct);
        var lead = await accessibleLeads.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (lead == null)
        {
            var access = await _db.CheckLeadAccessAsync(User, id, ct);
            if (access == LeadAccessResult.Forbidden)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new { message = CrmAccess.ForbiddenLeadMessage });
            }
            return NotFound();
        }

        var currentUserId = User.GetUserId();
        var agentId = NormalizeId(request.AgentId);
        var currentSoftwareId = NormalizeId(request.CurrentSoftwareId);
        var requestedAssignedUserId = NormalizeId(request.AssignedUserId);
        var lossReasonId = NormalizeId(request.LossReasonId);
        var assignedUserId = requestedAssignedUserId;

        if (!currentUserId.HasValue)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "کاربر جاری شناسایی نشد." });
        }

        if (User.IsExpert())
        {
            if (requestedAssignedUserId.HasValue && requestedAssignedUserId.Value != currentUserId.Value)
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "کارشناس فروش نمی‌تواند سرنخ را به کارشناس دیگری تخصیص دهد."
                });
            }
            assignedUserId = currentUserId;
        }
        else if (User.IsManager())
        {
            if (!requestedAssignedUserId.HasValue)
            {
                assignedUserId = lead.AssignedUserId ?? currentUserId;
            }
            else if (requestedAssignedUserId.Value != lead.AssignedUserId &&
                     !await _db.CanAssignLeadToUserAsync(User, requestedAssignedUserId.Value, ct))
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    message = "امکان تخصیص سرنخ به این کارشناس برای شما وجود ندارد."
                });
            }
        }

        var referenceError = await ValidateLeadReferencesAsync(
            request.OrganizationId,
            agentId,
            request.LeadSourceId,
            currentSoftwareId,
            assignedUserId,
            lossReasonId,
            ct);
        if (referenceError != null) return BadRequest(new { message = referenceError });

        var newStatus = await _db.CRMStatuses
            .FirstOrDefaultAsync(s => s.Id == request.StatusId, ct);
        if (newStatus == null)
            return BadRequest(new { message = "وضعیت انتخاب‌شده یافت نشد." });

        var failureRuleError = ValidateFailureStatusRule(newStatus, lossReasonId);
        if (failureRuleError != null) return BadRequest(new { message = failureRuleError });
        if (!IsFailureStatus(newStatus))
        {
            lossReasonId = null;
        }

        if (!string.IsNullOrWhiteSpace(request.Code))
        {
            var code = request.Code.Trim();
            var duplicateCode = await _db.CRMLeads
                .IgnoreQueryFilters()
                .AnyAsync(l => l.Id != id && l.Code == code, ct);
            if (duplicateCode)
                return Conflict(new { message = "کدی با این مقدار قبلاً ثبت شده است." });
            lead.Code = code;
        }

        var previousStatusId = lead.StatusId;

        lead.OrganizationId = request.OrganizationId;
        lead.AgentId = agentId;
        lead.LeadSourceId = request.LeadSourceId;
        lead.Temperature = request.Temperature;
        lead.ExpertCount = request.ExpertCount;
        lead.DataVolume = NormalizeOptional(request.DataVolume);
        lead.CurrentSoftwareId = currentSoftwareId;
        lead.AssignedUserId = assignedUserId;
        lead.StatusId = newStatus.Id;
        lead.LossReasonId = lossReasonId;
        lead.StatusDescription = NormalizeOptional(request.StatusDescription);

        if (previousStatusId != newStatus.Id)
        {
            _db.CRMStatusHistories.Add(new CRMStatusHistory
            {
                CRMLeadId = lead.Id,
                FromStatusId = previousStatusId,
                ToStatusId = newStatus.Id,
                LossReasonId = lossReasonId,
                Reason = NormalizeOptional(request.StatusDescription) ?? "تغییر وضعیت",
                ChangedByUserId = currentUserId,
                ChangedAt = DateTime.UtcNow
            });
        }

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "به‌روزرسانی سرنخ با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });
        }

        var dto = await GetLeadDtoAsync(lead.Id, ct);
        return Ok(dto);
    }

    /// <summary>
    /// Dedicated controlled status change endpoint.
    /// Selecting the "ناموفق" (failure) status requires a LossReason on the server side.
    /// Status history is always appended; contacts and follow-ups are never deleted.
    /// </summary>
    [HttpPost("{id}/change-status")]
    [HttpPut("{id}/change-status")]
    public async Task<IActionResult> ChangeStatus(Guid id, ChangeLeadStatusRequest request, CancellationToken ct)
    {
        var validation = await _changeStatusValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var access = await _db.CheckLeadAccessAsync(User, id, ct);
        if (access == LeadAccessResult.NotFound) return NotFound();
        if (access == LeadAccessResult.Forbidden)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = CrmAccess.ForbiddenLeadMessage });
        }

        var lead = await _db.CRMLeads.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (lead == null) return NotFound();

        var newStatus = await _db.CRMStatuses
            .FirstOrDefaultAsync(s => s.Id == request.StatusId, ct);
        if (newStatus == null)
            return BadRequest(new { message = "وضعیت انتخاب‌شده یافت نشد." });

        var lossReasonId = NormalizeId(request.LossReasonId);
        var failureRuleError = ValidateFailureStatusRule(newStatus, lossReasonId);
        if (failureRuleError != null) return BadRequest(new { message = failureRuleError });

        if (IsFailureStatus(newStatus))
        {
            var lossReasonExists = await _db.LossReasons
                .AnyAsync(l => l.Id == lossReasonId!.Value, ct);
            if (!lossReasonExists)
                return BadRequest(new { message = "دلیل عدم موفقیت یافت نشد." });
        }
        else
        {
            lossReasonId = null;
        }

        var previousStatusId = lead.StatusId;
        var description = NormalizeOptional(request.StatusDescription);

        lead.StatusId = newStatus.Id;
        lead.LossReasonId = lossReasonId;
        lead.StatusDescription = description;

        if (previousStatusId != newStatus.Id)
        {
            _db.CRMStatusHistories.Add(new CRMStatusHistory
            {
                CRMLeadId = lead.Id,
                FromStatusId = previousStatusId,
                ToStatusId = newStatus.Id,
                LossReasonId = lossReasonId,
                Reason = description ?? "تغییر وضعیت",
                ChangedByUserId = User.GetUserId(),
                ChangedAt = DateTime.UtcNow
            });
        }

        await _db.SaveChangesAsync(ct);

        var dto = await GetLeadDtoAsync(lead.Id, ct);
        return Ok(dto);
    }

    private async Task<string?> ValidateLeadReferencesAsync(
        Guid organizationId,
        Guid? agentId,
        Guid leadSourceId,
        Guid? currentSoftwareId,
        Guid? assignedUserId,
        Guid? lossReasonId,
        CancellationToken ct)
    {
        if (!await _db.Organizations.AnyAsync(o => o.Id == organizationId, ct))
            return "سازمان یافت نشد.";

        if (!await _db.LeadSources.AnyAsync(s => s.Id == leadSourceId, ct))
            return "منبع سرنخ یافت نشد.";

        if (agentId.HasValue)
        {
            var agent = await _db.OrganizationAgents
                .Where(a => a.Id == agentId.Value)
                .Select(a => new { a.Id, a.OrganizationId })
                .FirstOrDefaultAsync(ct);
            if (agent == null)
                return "نماینده سازمان یافت نشد.";
            if (agent.OrganizationId != organizationId)
                return "نماینده انتخاب‌شده متعلق به این سازمان نیست.";
        }

        if (currentSoftwareId.HasValue &&
            !await _db.CurrentSoftwares.AnyAsync(c => c.Id == currentSoftwareId.Value, ct))
            return "نرم‌افزار فعلی یافت نشد.";

        if (assignedUserId.HasValue &&
            !await _db.Users.AnyAsync(u => u.Id == assignedUserId.Value, ct))
            return "کارشناس مسئول یافت نشد.";

        if (lossReasonId.HasValue &&
            !await _db.LossReasons.AnyAsync(l => l.Id == lossReasonId.Value, ct))
            return "دلیل عدم موفقیت یافت نشد.";

        return null;
    }

    private static string? ValidateFailureStatusRule(CRMStatus status, Guid? lossReasonId)
    {
        if (IsFailureStatus(status) && !lossReasonId.HasValue)
        {
            return "برای تغییر وضعیت به «ناموفق»، انتخاب دلیل عدم موفقیت الزامی است.";
        }

        return null;
    }

    private static bool IsFailureStatus(CRMStatus status) =>
        status.Name.Contains("ناموفق", StringComparison.Ordinal);

    private async Task<string> GenerateLeadCodeAsync(CancellationToken ct)
    {
        var prefix = $"LD-{DateTime.UtcNow:yyyyMM}-";
        var existingCodes = await _db.CRMLeads
            .IgnoreQueryFilters()
            .Where(l => l.Code.StartsWith(prefix))
            .Select(l => l.Code)
            .ToListAsync(ct);

        var next = 1;
        foreach (var code in existingCodes)
        {
            if (int.TryParse(code[prefix.Length..], out var number) && number >= next)
                next = number + 1;
        }

        var candidate = $"{prefix}{next:D4}";
        while (await _db.CRMLeads.IgnoreQueryFilters().AnyAsync(l => l.Code == candidate, ct))
        {
            next++;
            candidate = $"{prefix}{next:D4}";
        }

        return candidate;
    }

    private async Task<CRMLeadDto?> GetLeadDtoAsync(Guid id, CancellationToken ct)
    {
        return await _db.CRMLeads
            .AsNoTracking()
            .Where(l => l.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);
    }

    private static List<CRMLeadTimelineItemDto> BuildTimeline(
        CRMLeadDto lead,
        List<CRMContactDto> contacts,
        List<CRMFollowUpDto> followUps,
        List<CRMDemoMeetingDto> demoMeetings,
        List<CRMLeadAssignmentDto> assignments,
        List<CRMStatusHistoryDto> statusHistory)
    {
        var items = new List<CRMLeadTimelineItemDto>
        {
            new()
            {
                Type = "created",
                EntityId = lead.Id,
                Timestamp = lead.CreatedAt,
                Title = "ایجاد سرنخ",
                Description = $"سرنخ {lead.Code} برای سازمان «{lead.OrganizationName}» ثبت شد."
            }
        };

        foreach (var contact in contacts)
        {
            var description = contact.FollowUpResultName;
            if (!string.IsNullOrWhiteSpace(contact.Notes))
            {
                description = string.IsNullOrWhiteSpace(description)
                    ? contact.Notes
                    : $"{description} - {contact.Notes}";
            }

            items.Add(new CRMLeadTimelineItemDto
            {
                Type = "contact",
                EntityId = contact.Id,
                Timestamp = contact.ContactAt,
                Title = "ثبت تماس",
                Description = description,
                ActorName = contact.UserName,
                Status = contact.FollowUpResultName
            });
        }

        foreach (var followUp in followUps)
        {
            var isCompleted = followUp.CompletedAt.HasValue || followUp.Status == FollowUpStatus.Completed;
            var timestamp = isCompleted
                ? followUp.CompletedAt ?? followUp.ScheduledAt
                : followUp.ScheduledAt;

            string title;
            if (isCompleted)
            {
                title = "ثبت نتیجه پیگیری";
            }
            else if (followUp.Status == FollowUpStatus.Cancelled)
            {
                title = "لغو پیگیری";
            }
            else
            {
                title = "برنامه‌ریزی پیگیری";
            }

            var parts = new List<string> { $"پیگیری شماره {followUp.SequenceNumber}" };
            if (isCompleted && !string.IsNullOrWhiteSpace(followUp.FollowUpResultName))
            {
                parts.Add(followUp.FollowUpResultName);
            }
            if (!string.IsNullOrWhiteSpace(followUp.Notes))
            {
                parts.Add(followUp.Notes);
            }

            items.Add(new CRMLeadTimelineItemDto
            {
                Type = "followUp",
                EntityId = followUp.Id,
                Timestamp = timestamp,
                Title = title,
                Description = string.Join(" - ", parts),
                ActorName = followUp.AssignedUserName,
                Status = followUp.Status.ToString()
            });
        }

        foreach (var meeting in demoMeetings)
        {
            var title = meeting.Status switch
            {
                DemoMeetingStatus.Completed => "برگزاری جلسه دمو",
                DemoMeetingStatus.NoShow => "عدم حضور در جلسه دمو",
                DemoMeetingStatus.Cancelled => "لغو جلسه دمو",
                _ => "برنامه‌ریزی جلسه دمو"
            };

            var parts = new List<string>();
            if (!string.IsNullOrWhiteSpace(meeting.OrganizationAgentName))
            {
                parts.Add($"نماینده: {meeting.OrganizationAgentName}");
            }
            if (!string.IsNullOrWhiteSpace(meeting.Result))
            {
                parts.Add(meeting.Result);
            }
            if (!string.IsNullOrWhiteSpace(meeting.Notes))
            {
                parts.Add(meeting.Notes);
            }

            items.Add(new CRMLeadTimelineItemDto
            {
                Type = "demoMeeting",
                EntityId = meeting.Id,
                Timestamp = meeting.MeetingAt,
                Title = title,
                Description = parts.Count > 0 ? string.Join(" - ", parts) : null,
                ActorName = meeting.PresenterUserName,
                Status = meeting.Status.ToString()
            });
        }

        foreach (var assignment in assignments)
        {
            var parts = new List<string>
            {
                $"از {assignment.FromUserName} به {assignment.ToUserName}"
            };
            if (!string.IsNullOrWhiteSpace(assignment.Reason))
            {
                parts.Add(assignment.Reason);
            }
            if (assignment.TransferOpenFollowUps)
            {
                parts.Add("پیگیری‌های باز منتقل شد");
            }

            items.Add(new CRMLeadTimelineItemDto
            {
                Type = "assignment",
                EntityId = assignment.Id,
                Timestamp = assignment.AssignedAt,
                Title = "ارجاع سرنخ",
                Description = string.Join(" - ", parts),
                ActorName = assignment.FromUserName
            });
        }

        foreach (var history in statusHistory)
        {
            // The initial creation history row (from == to) is represented by the "created" item.
            if (history.FromStatusId == history.ToStatusId)
            {
                continue;
            }

            var description = $"{history.FromStatusName} ← {history.ToStatusName}";
            if (!string.IsNullOrWhiteSpace(history.LossReasonName))
            {
                description = $"{description} - دلیل عدم موفقیت: {history.LossReasonName}";
            }
            if (!string.IsNullOrWhiteSpace(history.Reason))
            {
                description = $"{description} - {history.Reason}";
            }

            items.Add(new CRMLeadTimelineItemDto
            {
                Type = "statusChange",
                EntityId = history.Id,
                Timestamp = history.ChangedAt,
                Title = "تغییر وضعیت",
                Description = description,
                ActorName = history.ChangedByUserName,
                Status = history.ToStatusName
            });
        }

        return items
            .OrderByDescending(i => i.Timestamp)
            .ThenBy(i => i.Type, StringComparer.Ordinal)
            .ToList();
    }

    private static Guid? NormalizeId(Guid? id) =>
        id.HasValue && id.Value != Guid.Empty ? id : null;

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
