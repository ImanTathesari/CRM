using CRM.Application.Features.Organizations.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/organization-agents")]
[Authorize]
public class OrganizationAgentController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateOrganizationAgentRequest> _createValidator;
    private readonly IValidator<UpdateOrganizationAgentRequest> _updateValidator;

    public OrganizationAgentController(
        IAppDbContext db,
        IValidator<CreateOrganizationAgentRequest> createValidator,
        IValidator<UpdateOrganizationAgentRequest> updateValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.OrganizationAgents
            .Include(a => a.Organization)
            .Select(a => new
            {
                a.Id,
                a.OrganizationId,
                OrganizationName = a.Organization.Name,
                a.FullName,
                a.RoleTitle,
                a.Mobile,
                a.Email,
                a.IsPrimary
            })
            .OrderBy(a => a.FullName)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.OrganizationAgents
            .Include(a => a.Organization)
            .Where(a => a.Id == id)
            .Select(a => new
            {
                a.Id,
                a.OrganizationId,
                OrganizationName = a.Organization.Name,
                a.FullName,
                a.RoleTitle,
                a.Mobile,
                a.Email,
                a.IsPrimary
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrganizationAgentRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var fullName = request.FullName.Trim();
        if (string.IsNullOrWhiteSpace(fullName))
            return BadRequest(new { message = "نام کامل نماینده الزامی است." });

        var organization = await _db.Organizations
            .Where(o => o.Id == request.OrganizationId)
            .Select(o => new { o.Id, o.Name })
            .FirstOrDefaultAsync(ct);
        if (organization == null)
            return BadRequest(new { message = "سازمان یافت نشد." });

        if (request.IsPrimary)
        {
            var existingPrimaries = await _db.OrganizationAgents
                .Where(a => a.OrganizationId == request.OrganizationId && a.IsPrimary)
                .ToListAsync(ct);
            foreach (var primary in existingPrimaries)
            {
                primary.IsPrimary = false;
            }
        }

        var agent = new OrganizationAgent
        {
            OrganizationId = request.OrganizationId,
            FullName = fullName,
            RoleTitle = NormalizeOptional(request.RoleTitle),
            Mobile = NormalizeOptional(request.Mobile),
            Email = NormalizeOptional(request.Email),
            IsPrimary = request.IsPrimary
        };

        _db.OrganizationAgents.Add(agent);
        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "ثبت نماینده با خطا مواجه شد؛ داده نامعتبر است." });
        }

        var dto = new OrganizationAgentDto
        {
            Id = agent.Id,
            CreatedAt = agent.CreatedAt,
            OrganizationId = agent.OrganizationId,
            OrganizationName = organization.Name,
            FullName = agent.FullName,
            RoleTitle = agent.RoleTitle,
            Mobile = agent.Mobile,
            Email = agent.Email,
            IsPrimary = agent.IsPrimary
        };

        return CreatedAtAction(nameof(GetById), new { id = agent.Id }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateOrganizationAgentRequest request, CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var agent = await _db.OrganizationAgents
            .FirstOrDefaultAsync(a => a.Id == id, ct);
        if (agent == null) return NotFound();

        var fullName = request.FullName.Trim();
        if (string.IsNullOrWhiteSpace(fullName))
            return BadRequest(new { message = "نام کامل نماینده الزامی است." });

        var organization = await _db.Organizations
            .Where(o => o.Id == request.OrganizationId)
            .Select(o => new { o.Id, o.Name })
            .FirstOrDefaultAsync(ct);
        if (organization == null)
            return BadRequest(new { message = "سازمان یافت نشد." });

        if (request.IsPrimary)
        {
            var otherPrimaries = await _db.OrganizationAgents
                .Where(a => a.OrganizationId == request.OrganizationId && a.Id != id && a.IsPrimary)
                .ToListAsync(ct);
            foreach (var primary in otherPrimaries)
            {
                primary.IsPrimary = false;
            }
        }

        agent.OrganizationId = request.OrganizationId;
        agent.FullName = fullName;
        agent.RoleTitle = NormalizeOptional(request.RoleTitle);
        agent.Mobile = NormalizeOptional(request.Mobile);
        agent.Email = NormalizeOptional(request.Email);
        agent.IsPrimary = request.IsPrimary;

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "به‌روزرسانی نماینده با خطا مواجه شد؛ داده نامعتبر است." });
        }

        var dto = new OrganizationAgentDto
        {
            Id = agent.Id,
            CreatedAt = agent.CreatedAt,
            OrganizationId = agent.OrganizationId,
            OrganizationName = organization.Name,
            FullName = agent.FullName,
            RoleTitle = agent.RoleTitle,
            Mobile = agent.Mobile,
            Email = agent.Email,
            IsPrimary = agent.IsPrimary
        };

        return Ok(dto);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
