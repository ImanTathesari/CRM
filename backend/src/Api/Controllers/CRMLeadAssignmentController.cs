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
[Route("api/crm-lead-assignments")]
[Authorize]
public class CRMLeadAssignmentController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateCRMLeadAssignmentRequest> _createValidator;

    public CRMLeadAssignmentController(
        IAppDbContext db,
        IValidator<CreateCRMLeadAssignmentRequest> createValidator)
    {
        _db = db;
        _createValidator = createValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] Guid? leadId,
        [FromQuery] Guid? fromUserId,
        [FromQuery] Guid? toUserId,
        CancellationToken ct)
    {
        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMLeadAssignments
            .AsNoTracking()
            .Where(a => accessibleLeadIds.Contains(a.CRMLeadId));

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(a => a.CRMLeadId == leadId.Value);
        }
        if (fromUserId.HasValue && fromUserId != Guid.Empty)
        {
            query = query.Where(a => a.FromUserId == fromUserId.Value);
        }
        if (toUserId.HasValue && toUserId != Guid.Empty)
        {
            query = query.Where(a => a.ToUserId == toUserId.Value);
        }

        var items = await query
            .OrderByDescending(a => a.AssignedAt)
            .ThenByDescending(a => a.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await _db.CRMLeadAssignments
            .AsNoTracking()
            .Where(a => a.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);
        if (item == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, item.CRMLeadId, ct);
        if (access != null) return access;
        return Ok(item);
    }

    /// <summary>
    /// Refers a lead to a new expert. Rejects self-assignment, preserves assignment history,
    /// updates the lead's responsible expert and optionally transfers open follow-ups.
    /// </summary>
    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMLeadAssignmentRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var access = await _db.EnsureLeadAccessAsync(User, request.CRMLeadId, ct);
        if (access != null) return access;

        var lead = await _db.CRMLeads.FirstOrDefaultAsync(l => l.Id == request.CRMLeadId, ct);
        if (lead == null) return NotFound();

        Guid fromUserId;
        if (lead.AssignedUserId.HasValue)
        {
            if (request.FromUserId != Guid.Empty && request.FromUserId != lead.AssignedUserId.Value)
            {
                return BadRequest(new { message = "کارشناس فعلی انتخاب‌شده با کارشناس مسئول سرنخ همخوانی ندارد." });
            }
            fromUserId = lead.AssignedUserId.Value;
        }
        else
        {
            // Unassigned leads: record the assigning user (or the supplied expert) as the source of the assignment.
            var fallbackFrom = request.FromUserId != Guid.Empty
                ? request.FromUserId
                : User.GetUserId() ?? Guid.Empty;

            if (fallbackFrom == Guid.Empty)
            {
                return BadRequest(new { message = "کارشناس فعلی مشخص نیست." });
            }
            if (!await _db.Users.AnyAsync(u => u.Id == fallbackFrom && !u.IsDeleted, ct))
            {
                return BadRequest(new { message = "کارشناس فعلی یافت نشد." });
            }
            fromUserId = fallbackFrom;
        }

        if (lead.AssignedUserId.HasValue && fromUserId == request.ToUserId)
        {
            return BadRequest(new { message = "ارجاع به همان کارشناس فعلی مجاز نیست." });
        }

        var targetUser = await _db.Users
            .Where(u => u.Id == request.ToUserId)
            .Select(u => new { u.Id, u.IsActive })
            .FirstOrDefaultAsync(ct);
        if (targetUser == null || !targetUser.IsActive)
        {
            return BadRequest(new { message = "کارشناس جدید یافت نشد یا غیرفعال است." });
        }

        if (!await _db.CanReferLeadToUserAsync(User, request.ToUserId, ct))
        {
            return StatusCode(StatusCodes.Status403Forbidden, new
            {
                message = "امکان ارجاع سرنخ به این کارشناس برای شما وجود ندارد."
            });
        }

        var assignment = new CRMLeadAssignment
        {
            CRMLeadId = lead.Id,
            FromUserId = fromUserId,
            ToUserId = request.ToUserId,
            Reason = NormalizeOptional(request.Reason),
            TransferOpenFollowUps = request.TransferOpenFollowUps,
            AssignedAt = DateTime.UtcNow
        };
        _db.CRMLeadAssignments.Add(assignment);

        // Update the lead's responsible expert.
        lead.AssignedUserId = request.ToUserId;

        if (request.TransferOpenFollowUps)
        {
            var openFollowUps = await _db.CRMFollowUps
                .Where(f => f.CRMLeadId == lead.Id && f.Status == FollowUpStatus.Open)
                .ToListAsync(ct);

            foreach (var followUp in openFollowUps)
            {
                followUp.AssignedUserId = request.ToUserId;
            }
        }

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "ثبت ارجاع با خطا مواجه شد؛ داده نامعتبر است." });
        }

        var dto = await GetAssignmentDtoAsync(assignment.Id, ct);
        return CreatedAtAction(nameof(GetById), new { id = assignment.Id }, dto);
    }

    private async Task<CRMLeadAssignmentDto?> GetAssignmentDtoAsync(Guid id, CancellationToken ct)
    {
        return await _db.CRMLeadAssignments
            .AsNoTracking()
            .Where(a => a.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
