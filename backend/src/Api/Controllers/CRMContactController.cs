using CRM.Api.Projections;
using CRM.Api.Security;
using CRM.Application.Features.CRM.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-contacts")]
[Authorize]
public class CRMContactController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateCRMContactRequest> _createValidator;
    private readonly IValidator<UpdateCRMContactRequest> _updateValidator;

    public CRMContactController(
        IAppDbContext db,
        IValidator<CreateCRMContactRequest> createValidator,
        IValidator<UpdateCRMContactRequest> updateValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] Guid? leadId, CancellationToken ct)
    {
        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMContacts
            .AsNoTracking()
            .Where(c => accessibleLeadIds.Contains(c.CRMLeadId));

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(c => c.CRMLeadId == leadId.Value);
        }

        var items = await query
            .OrderByDescending(c => c.ContactAt)
            .ThenByDescending(c => c.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await _db.CRMContacts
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
    public async Task<IActionResult> Create(CreateCRMContactRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var access = await _db.EnsureLeadAccessAsync(User, request.CRMLeadId, ct);
        if (access != null) return access;

        var lead = await _db.CRMLeads
            .Where(l => l.Id == request.CRMLeadId)
            .Select(l => new { l.Id, l.OrganizationId })
            .FirstOrDefaultAsync(ct);
        if (lead == null) return BadRequest(new { message = "مشتری یافت نشد." });

        var agentValid = await ValidateAgentAsync(request.OrganizationAgentId, lead.OrganizationId, ct);
        if (!agentValid) return BadRequest(new { message = "نماینده سازمان متعلق به سازمان این مشتری نیست." });

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه تماس یافت نشد." });

        var userId = User.GetUserId();
        if (!userId.HasValue)
        {
            return StatusCode(StatusCodes.Status403Forbidden, new { message = "کاربر جاری شناسایی نشد." });
        }

        var contact = new CRMContact
        {
            CRMLeadId = request.CRMLeadId,
            OrganizationAgentId = request.OrganizationAgentId,
            ContactAt = request.ContactAt,
            FollowUpResultId = request.FollowUpResultId,
            Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim(),
            UserId = userId.Value
        };

        _db.CRMContacts.Add(contact);
        await _db.SaveChangesAsync(ct);

        await RecalculateLeadFirstContactAsync(request.CRMLeadId, ct);

        return CreatedAtAction(nameof(GetById), new { id = contact.Id }, new { contact.Id });
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateCRMContactRequest request, CancellationToken ct)
    {
        if (id != request.Id) return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var contact = await _db.CRMContacts.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (contact == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, contact.CRMLeadId, ct);
        if (access != null) return access;

        var leadOrganizationId = await _db.CRMLeads
            .Where(l => l.Id == contact.CRMLeadId)
            .Select(l => (Guid?)l.OrganizationId)
            .FirstOrDefaultAsync(ct);
        if (!leadOrganizationId.HasValue) return BadRequest(new { message = "مشتری یافت نشد." });

        var agentValid = await ValidateAgentAsync(request.OrganizationAgentId, leadOrganizationId.Value, ct);
        if (!agentValid) return BadRequest(new { message = "نماینده سازمان متعلق به سازمان این مشتری نیست." });

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه تماس یافت نشد." });

        contact.OrganizationAgentId = request.OrganizationAgentId;
        contact.ContactAt = request.ContactAt;
        contact.FollowUpResultId = request.FollowUpResultId;
        contact.Notes = string.IsNullOrWhiteSpace(request.Notes) ? null : request.Notes.Trim();

        await _db.SaveChangesAsync(ct);
        await RecalculateLeadFirstContactAsync(contact.CRMLeadId, ct);

        return Ok(new { message = "تماس با موفقیت ویرایش شد." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var contact = await _db.CRMContacts.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (contact == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, contact.CRMLeadId, ct);
        if (access != null) return access;

        var leadId = contact.CRMLeadId;
        contact.IsDeleted = true;
        contact.DeletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        await RecalculateLeadFirstContactAsync(leadId, ct);

        return Ok(new { message = "تماس با موفقیت حذف شد." });
    }

    private async Task<bool> ValidateAgentAsync(Guid agentId, Guid organizationId, CancellationToken ct)
    {
        return await _db.OrganizationAgents
            .AnyAsync(a => a.Id == agentId && a.OrganizationId == organizationId, ct);
    }

    private async Task RecalculateLeadFirstContactAsync(Guid leadId, CancellationToken ct)
    {
        var lead = await _db.CRMLeads.FirstOrDefaultAsync(l => l.Id == leadId, ct);
        if (lead == null) return;

        var oldest = await _db.CRMContacts
            .Where(c => c.CRMLeadId == leadId)
            .OrderBy(c => c.ContactAt)
            .Select(c => (DateTime?)c.ContactAt)
            .FirstOrDefaultAsync(ct);

        lead.FirstContactAt = oldest;
        await _db.SaveChangesAsync(ct);
    }
}
