using CRM.Application.Features.Organizations.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/organizations")]
[Authorize]
public class OrganizationController : ControllerBase
{
    private readonly IAppDbContext _db;
    private readonly IValidator<CreateOrganizationRequest> _createValidator;
    private readonly IValidator<UpdateOrganizationRequest> _updateValidator;

    public OrganizationController(
        IAppDbContext db,
        IValidator<CreateOrganizationRequest> createValidator,
        IValidator<UpdateOrganizationRequest> updateValidator)
    {
        _db = db;
        _createValidator = createValidator;
        _updateValidator = updateValidator;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.Organizations
            .Include(o => o.OrganizationType)
            .Include(o => o.Province)
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.OrganizationTypeId,
                OrganizationTypeName = o.OrganizationType.Name,
                o.ProvinceId,
                ProvinceName = o.Province.Name,
                o.Website,
                o.Address,
                o.Phone
            })
            .OrderBy(o => o.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.Organizations
            .Include(o => o.OrganizationType)
            .Include(o => o.Province)
            .Where(o => o.Id == id)
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.OrganizationTypeId,
                OrganizationTypeName = o.OrganizationType.Name,
                o.ProvinceId,
                ProvinceName = o.Province.Name,
                o.Website,
                o.Address,
                o.Phone
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }

    [HttpPost]
    public async Task<IActionResult> Create(CreateOrganizationRequest request, CancellationToken ct)
    {
        var validation = await _createValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام سازمان الزامی است." });

        var orgType = await _db.OrganizationTypes
            .Where(t => t.Id == request.OrganizationTypeId)
            .Select(t => new { t.Id, t.Name })
            .FirstOrDefaultAsync(ct);
        if (orgType == null)
            return BadRequest(new { message = "نوع سازمان یافت نشد." });

        var province = await _db.Provinces
            .Where(p => p.Id == request.ProvinceId)
            .Select(p => new { p.Id, p.Name })
            .FirstOrDefaultAsync(ct);
        if (province == null)
            return BadRequest(new { message = "استان یافت نشد." });

        var duplicateName = await _db.Organizations
            .IgnoreQueryFilters()
            .AnyAsync(o => o.Name == name, ct);
        if (duplicateName)
            return Conflict(new { message = "سازمانی با این نام قبلاً ثبت شده است." });

        var organization = new Organization
        {
            Name = name,
            OrganizationTypeId = request.OrganizationTypeId,
            Website = NormalizeOptional(request.Website),
            ProvinceId = request.ProvinceId,
            Address = NormalizeOptional(request.Address),
            Phone = NormalizeOptional(request.Phone)
        };

        _db.Organizations.Add(organization);
        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "ثبت سازمان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });
        }

        var dto = new OrganizationDto
        {
            Id = organization.Id,
            CreatedAt = organization.CreatedAt,
            Name = organization.Name,
            OrganizationTypeId = organization.OrganizationTypeId,
            OrganizationTypeName = orgType.Name,
            Website = organization.Website,
            ProvinceId = organization.ProvinceId,
            ProvinceName = province.Name,
            Address = organization.Address,
            Phone = organization.Phone
        };

        return CreatedAtAction(nameof(GetById), new { id = organization.Id }, dto);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, UpdateOrganizationRequest request, CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await _updateValidator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var organization = await _db.Organizations
            .FirstOrDefaultAsync(o => o.Id == id, ct);
        if (organization == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام سازمان الزامی است." });

        var orgType = await _db.OrganizationTypes
            .Where(t => t.Id == request.OrganizationTypeId)
            .Select(t => new { t.Id, t.Name })
            .FirstOrDefaultAsync(ct);
        if (orgType == null)
            return BadRequest(new { message = "نوع سازمان یافت نشد." });

        var province = await _db.Provinces
            .Where(p => p.Id == request.ProvinceId)
            .Select(p => new { p.Id, p.Name })
            .FirstOrDefaultAsync(ct);
        if (province == null)
            return BadRequest(new { message = "استان یافت نشد." });

        var duplicateName = await _db.Organizations
            .IgnoreQueryFilters()
            .AnyAsync(o => o.Id != id && o.Name == name, ct);
        if (duplicateName)
            return Conflict(new { message = "سازمانی با این نام قبلاً ثبت شده است." });

        organization.Name = name;
        organization.OrganizationTypeId = request.OrganizationTypeId;
        organization.Website = NormalizeOptional(request.Website);
        organization.ProvinceId = request.ProvinceId;
        organization.Address = NormalizeOptional(request.Address);
        organization.Phone = NormalizeOptional(request.Phone);

        try
        {
            await _db.SaveChangesAsync(ct);
        }
        catch (DbUpdateException)
        {
            return Conflict(new { message = "به‌روزرسانی سازمان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });
        }

        var dto = new OrganizationDto
        {
            Id = organization.Id,
            CreatedAt = organization.CreatedAt,
            Name = organization.Name,
            OrganizationTypeId = organization.OrganizationTypeId,
            OrganizationTypeName = orgType.Name,
            Website = organization.Website,
            ProvinceId = organization.ProvinceId,
            ProvinceName = province.Name,
            Address = organization.Address,
            Phone = organization.Phone
        };

        return Ok(dto);
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
