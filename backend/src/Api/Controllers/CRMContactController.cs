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
    public async Task<IActionResult> GetAll([FromQuery] Guid? leadId)
    {
        var query = _db.CRMContacts
            .Include(c => c.OrganizationAgent)
            .Include(c => c.FollowUpResult)
            .Include(c => c.User)
            .AsQueryable();

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(c => c.CRMLeadId == leadId);
        }

        var items = await query
            .OrderByDescending(c => c.ContactAt)
            .Select(c => new CRMContactDto
            {
                Id = c.Id,
                CreatedAt = c.CreatedAt,
                CRMLeadId = c.CRMLeadId,
                OrganizationAgentId = c.OrganizationAgentId,
                OrganizationAgentName = c.OrganizationAgent != null ? c.OrganizationAgent.FullName : string.Empty,
                OrganizationAgentMobile = c.OrganizationAgent != null ? c.OrganizationAgent.Mobile : null,
                OrganizationAgentRoleTitle = c.OrganizationAgent != null ? c.OrganizationAgent.RoleTitle : null,
                ContactAt = c.ContactAt,
                FollowUpResultId = c.FollowUpResultId,
                FollowUpResultName = c.FollowUpResult != null ? c.FollowUpResult.Name : string.Empty,
                Notes = c.Notes,
                UserId = c.UserId,
                UserName = c.User != null ? c.User.Username : string.Empty
            })
            .ToListAsync();

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var c = await _db.CRMContacts
            .Include(c => c.OrganizationAgent)
            .Include(c => c.FollowUpResult)
            .Include(c => c.User)
            .Where(x => x.Id == id)
            .Select(c => new CRMContactDto
            {
                Id = c.Id,
                CreatedAt = c.CreatedAt,
                CRMLeadId = c.CRMLeadId,
                OrganizationAgentId = c.OrganizationAgentId,
                OrganizationAgentName = c.OrganizationAgent != null ? c.OrganizationAgent.FullName : string.Empty,
                OrganizationAgentMobile = c.OrganizationAgent != null ? c.OrganizationAgent.Mobile : null,
                OrganizationAgentRoleTitle = c.OrganizationAgent != null ? c.OrganizationAgent.RoleTitle : null,
                ContactAt = c.ContactAt,
                FollowUpResultId = c.FollowUpResultId,
                FollowUpResultName = c.FollowUpResult != null ? c.FollowUpResult.Name : string.Empty,
                Notes = c.Notes,
                UserId = c.UserId,
                UserName = c.User != null ? c.User.Username : string.Empty
            })
            .FirstOrDefaultAsync();

        if (c == null) return NotFound();
        return Ok(c);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMContactRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var leadExists = await _db.CRMLeads.AnyAsync(l => l.Id == request.CRMLeadId, ct);
        if (!leadExists) return BadRequest(new { message = "مشتری یافت نشد." });

        var agentExists = await _db.OrganizationAgents.AnyAsync(a => a.Id == request.OrganizationAgentId, ct);
        if (!agentExists) return BadRequest(new { message = "نماینده سازمان یافت نشد." });

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه تماس یافت نشد." });

        var userId = Guid.Parse(User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value);

        var contact = new CRMContact
        {
            CRMLeadId = request.CRMLeadId,
            OrganizationAgentId = request.OrganizationAgentId,
            ContactAt = request.ContactAt,
            FollowUpResultId = request.FollowUpResultId,
            Notes = request.Notes,
            UserId = userId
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

        var contact = await _db.CRMContacts.FindAsync(new object[] { id }, ct);
        if (contact == null) return NotFound();

        var agentExists = await _db.OrganizationAgents.AnyAsync(a => a.Id == request.OrganizationAgentId, ct);
        if (!agentExists) return BadRequest(new { message = "نماینده سازمان یافت نشد." });

        var resultExists = await _db.FollowUpResults.AnyAsync(r => r.Id == request.FollowUpResultId, ct);
        if (!resultExists) return BadRequest(new { message = "نتیجه تماس یافت نشد." });

        contact.OrganizationAgentId = request.OrganizationAgentId;
        contact.ContactAt = request.ContactAt;
        contact.FollowUpResultId = request.FollowUpResultId;
        contact.Notes = request.Notes;

        await _db.SaveChangesAsync(ct);
        await RecalculateLeadFirstContactAsync(contact.CRMLeadId, ct);

        return Ok(new { message = "تماس با موفقیت ویرایش شد." });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var contact = await _db.CRMContacts.FindAsync(new object[] { id }, ct);
        if (contact == null) return NotFound();

        var leadId = contact.CRMLeadId;
        contact.IsDeleted = true;
        contact.DeletedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        await RecalculateLeadFirstContactAsync(leadId, ct);

        return Ok(new { message = "تماس با موفقیت حذف شد." });
    }

    private async Task RecalculateLeadFirstContactAsync(Guid leadId, CancellationToken ct)
    {
        var lead = await _db.CRMLeads.FindAsync(new object[] { leadId }, ct);
        if (lead != null)
        {
            var oldest = await _db.CRMContacts
                .Where(c => c.CRMLeadId == leadId && !c.IsDeleted)
                .OrderBy(c => c.ContactAt)
                .Select(c => (DateTime?)c.ContactAt)
                .FirstOrDefaultAsync(ct);

            lead.FirstContactAt = oldest;
            await _db.SaveChangesAsync(ct);
        }
    }
}
