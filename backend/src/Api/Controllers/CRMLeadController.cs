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

    public CRMLeadController(
        IAppDbContext db,
        IValidator<CreateCRMLeadRequest> createValidator,
        IValidator<UpdateCRMLeadRequest> updateValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMLeads
            .Include(l => l.Organization)
            .Include(l => l.Agent)
            .Include(l => l.LeadSource)
            .Include(l => l.Status)
            .Select(l => new
            {
                l.Id,
                l.Code,
                l.OrganizationId,
                OrganizationName = l.Organization.Name,
                l.AgentId,
                AgentFullName = l.Agent!.FullName,
                l.LeadSourceId,
                LeadSourceName = l.LeadSource.Name,
                l.Temperature,
                l.ExpertCount,
                l.DataVolume,
                l.CurrentSoftwareId,
                l.AssignedUserId,
                l.StatusId,
                StatusName = l.Status.Name,
                StatusColor = l.Status.Color,
                l.LossReasonId,
                l.StatusDescription
            })
            .OrderByDescending(l => l.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMLeads
            .Include(l => l.Organization)
            .Include(l => l.Agent)
            .Include(l => l.LeadSource)
            .Include(l => l.Status)
            .Where(l => l.Id == id)
            .Select(l => new
            {
                l.Id,
                l.Code,
                l.OrganizationId,
                OrganizationName = l.Organization.Name,
                l.AgentId,
                AgentFullName = l.Agent!.FullName,
                l.LeadSourceId,
                LeadSourceName = l.LeadSource.Name,
                l.Temperature,
                l.ExpertCount,
                l.DataVolume,
                l.CurrentSoftwareId,
                l.AssignedUserId,
                l.StatusId,
                StatusName = l.Status.Name,
                StatusColor = l.Status.Color,
                l.LossReasonId,
                l.StatusDescription
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateCRMLeadRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var agentId = NormalizeId(request.AgentId);
        var currentSoftwareId = NormalizeId(request.CurrentSoftwareId);
        var assignedUserId = NormalizeId(request.AssignedUserId);
        var lossReasonId = NormalizeId(request.LossReasonId);
        var requestedStatusId = NormalizeId(request.StatusId);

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
            Reason = "ایجاد سرنخ",
            ChangedByUserId = GetCurrentUserId(),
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

        var lead = await _db.CRMLeads
            .FirstOrDefaultAsync(l => l.Id == id, ct);
        if (lead == null) return NotFound();

        var agentId = NormalizeId(request.AgentId);
        var currentSoftwareId = NormalizeId(request.CurrentSoftwareId);
        var assignedUserId = NormalizeId(request.AssignedUserId);
        var lossReasonId = NormalizeId(request.LossReasonId);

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
                Reason = NormalizeOptional(request.StatusDescription) ?? "تغییر وضعیت",
                ChangedByUserId = GetCurrentUserId(),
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
            .Select(l => new CRMLeadDto
            {
                Id = l.Id,
                CreatedAt = l.CreatedAt,
                Code = l.Code,
                OrganizationId = l.OrganizationId,
                OrganizationName = l.Organization.Name,
                OrganizationTypeName = l.Organization.OrganizationType.Name,
                OrganizationTypeId = l.Organization.OrganizationTypeId,
                ProvinceId = l.Organization.ProvinceId,
                ProvinceName = l.Organization.Province.Name,
                OrganizationPhone = l.Organization.Phone,
                OrganizationAddress = l.Organization.Address,
                OrganizationWebsite = l.Organization.Website,
                AgentId = l.AgentId,
                AgentFullName = l.Agent != null ? l.Agent.FullName : null,
                AgentMobile = l.Agent != null ? l.Agent.Mobile : null,
                AgentRoleTitle = l.Agent != null ? l.Agent.RoleTitle : null,
                AgentEmail = l.Agent != null ? l.Agent.Email : null,
                LeadSourceId = l.LeadSourceId,
                LeadSourceName = l.LeadSource.Name,
                Temperature = l.Temperature,
                ExpertCount = l.ExpertCount,
                DataVolume = l.DataVolume,
                CurrentSoftwareId = l.CurrentSoftwareId,
                CurrentSoftwareName = l.CurrentSoftware != null ? l.CurrentSoftware.Name : null,
                AssignedUserId = l.AssignedUserId,
                AssignedUserName = l.AssignedUser != null ? l.AssignedUser.Username : null,
                StatusId = l.StatusId,
                StatusName = l.Status.Name,
                StatusColor = l.Status.Color,
                StatusSortOrder = l.Status.SortOrder,
                StatusIsClosed = l.Status.IsClosed,
                LossReasonId = l.LossReasonId,
                LossReasonName = l.LossReason != null ? l.LossReason.Name : null,
                StatusDescription = l.StatusDescription,
                FirstContactAt = l.FirstContactAt
            })
            .FirstOrDefaultAsync(ct);
    }

    private Guid? GetCurrentUserId()
    {
        var value = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)?.Value;
        return Guid.TryParse(value, out var userId) ? userId : null;
    }

    private static Guid? NormalizeId(Guid? id) =>
        id.HasValue && id.Value != Guid.Empty ? id : null;

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
