using CRM.Application.Features.BaseData.Dtos;
using CRM.Application.Interfaces;
using CRM.Domain.Entities;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/base-data")]
[Authorize]
public class BaseDataController : ControllerBase
{
    private readonly IAppDbContext _db;

    public BaseDataController(IAppDbContext db)
    {
        _db = db;
    }

    // Provinces
    [HttpGet("provinces")]
    public async Task<IActionResult> GetProvinces()
    {
        var items = await _db.Provinces
            .Select(p => new { p.Id, p.Name, p.Code })
            .OrderBy(p => p.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("provinces")]
    public async Task<IActionResult> CreateProvince(
        CreateProvinceRequest request,
        [FromServices] IValidator<CreateProvinceRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        var code = request.Code.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام استان الزامی است." });
        if (string.IsNullOrWhiteSpace(code))
            return BadRequest(new { message = "کد استان الزامی است." });

        if (await _db.Provinces.IgnoreQueryFilters().AnyAsync(p => p.Name == name, ct))
            return Conflict(new { message = "استانی با این نام قبلاً ثبت شده است." });
        if (await _db.Provinces.IgnoreQueryFilters().AnyAsync(p => p.Code == code, ct))
            return Conflict(new { message = "استانی با این کد قبلاً ثبت شده است." });

        var province = new Province { Name = name, Code = code };
        _db.Provinces.Add(province);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت استان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/provinces/{province.Id}",
            new { province.Id, province.Name, province.Code });
    }

    [HttpPut("provinces/{id}")]
    public async Task<IActionResult> UpdateProvince(
        Guid id,
        UpdateProvinceRequest request,
        [FromServices] IValidator<UpdateProvinceRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var province = await _db.Provinces.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (province == null) return NotFound();

        var name = request.Name.Trim();
        var code = request.Code.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام استان الزامی است." });
        if (string.IsNullOrWhiteSpace(code))
            return BadRequest(new { message = "کد استان الزامی است." });

        if (await _db.Provinces.IgnoreQueryFilters()
            .AnyAsync(p => p.Id != id && p.Name == name, ct))
            return Conflict(new { message = "استانی با این نام قبلاً ثبت شده است." });
        if (await _db.Provinces.IgnoreQueryFilters()
            .AnyAsync(p => p.Id != id && p.Code == code, ct))
            return Conflict(new { message = "استانی با این کد قبلاً ثبت شده است." });

        province.Name = name;
        province.Code = code;
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی استان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { province.Id, province.Name, province.Code });
    }

    // Departments
    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments()
    {
        var items = await _db.Departments
            .Select(d => new { d.Id, d.Name, d.Description })
            .OrderBy(d => d.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("departments")]
    public async Task<IActionResult> CreateDepartment(
        CreateDepartmentRequest request,
        [FromServices] IValidator<CreateDepartmentRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام واحد سازمانی الزامی است." });

        if (await _db.Departments.IgnoreQueryFilters().AnyAsync(d => d.Name == name, ct))
            return Conflict(new { message = "واحدی با این نام قبلاً ثبت شده است." });

        var department = new Department
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.Departments.Add(department);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت واحد سازمانی با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/departments/{department.Id}",
            new { department.Id, department.Name, department.Description });
    }

    [HttpPut("departments/{id}")]
    public async Task<IActionResult> UpdateDepartment(
        Guid id,
        UpdateDepartmentRequest request,
        [FromServices] IValidator<UpdateDepartmentRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var department = await _db.Departments.FirstOrDefaultAsync(d => d.Id == id, ct);
        if (department == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام واحد سازمانی الزامی است." });

        if (await _db.Departments.IgnoreQueryFilters()
            .AnyAsync(d => d.Id != id && d.Name == name, ct))
            return Conflict(new { message = "واحدی با این نام قبلاً ثبت شده است." });

        department.Name = name;
        department.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی واحد سازمانی با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { department.Id, department.Name, department.Description });
    }

    // Permissions
    [HttpGet("permissions")]
    public async Task<IActionResult> GetPermissions()
    {
        var items = await _db.Permissions
            .Select(p => new { p.Id, p.Name, p.Code, p.Description })
            .OrderBy(p => p.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("permissions")]
    public async Task<IActionResult> CreatePermission(
        CreatePermissionRequest request,
        [FromServices] IValidator<CreatePermissionRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        var code = request.Code.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام مجوز الزامی است." });
        if (string.IsNullOrWhiteSpace(code))
            return BadRequest(new { message = "کد مجوز الزامی است." });

        if (await _db.Permissions.IgnoreQueryFilters().AnyAsync(p => p.Name == name, ct))
            return Conflict(new { message = "مجوزی با این نام قبلاً ثبت شده است." });
        if (await _db.Permissions.IgnoreQueryFilters().AnyAsync(p => p.Code == code, ct))
            return Conflict(new { message = "مجوزی با این کد قبلاً ثبت شده است." });

        var permission = new Permission
        {
            Name = name,
            Code = code,
            Description = NormalizeOptional(request.Description)
        };
        _db.Permissions.Add(permission);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت مجوز با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/permissions/{permission.Id}",
            new { permission.Id, permission.Name, permission.Code, permission.Description });
    }

    [HttpPut("permissions/{id}")]
    public async Task<IActionResult> UpdatePermission(
        Guid id,
        UpdatePermissionRequest request,
        [FromServices] IValidator<UpdatePermissionRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var permission = await _db.Permissions.FirstOrDefaultAsync(p => p.Id == id, ct);
        if (permission == null) return NotFound();

        var name = request.Name.Trim();
        var code = request.Code.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام مجوز الزامی است." });
        if (string.IsNullOrWhiteSpace(code))
            return BadRequest(new { message = "کد مجوز الزامی است." });

        if (await _db.Permissions.IgnoreQueryFilters()
            .AnyAsync(p => p.Id != id && p.Name == name, ct))
            return Conflict(new { message = "مجوزی با این نام قبلاً ثبت شده است." });
        if (await _db.Permissions.IgnoreQueryFilters()
            .AnyAsync(p => p.Id != id && p.Code == code, ct))
            return Conflict(new { message = "مجوزی با این کد قبلاً ثبت شده است." });

        permission.Name = name;
        permission.Code = code;
        permission.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی مجوز با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { permission.Id, permission.Name, permission.Code, permission.Description });
    }

    // OrganizationTypes
    [HttpGet("organization-types")]
    public async Task<IActionResult> GetOrganizationTypes()
    {
        var items = await _db.OrganizationTypes
            .Select(o => new { o.Id, o.Name, o.Description })
            .OrderBy(o => o.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("organization-types")]
    public async Task<IActionResult> CreateOrganizationType(
        CreateOrganizationTypeRequest request,
        [FromServices] IValidator<CreateOrganizationTypeRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نوع سازمان الزامی است." });

        if (await _db.OrganizationTypes.IgnoreQueryFilters().AnyAsync(o => o.Name == name, ct))
            return Conflict(new { message = "نوع سازمانی با این نام قبلاً ثبت شده است." });

        var organizationType = new OrganizationType
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.OrganizationTypes.Add(organizationType);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت نوع سازمان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/organization-types/{organizationType.Id}",
            new { organizationType.Id, organizationType.Name, organizationType.Description });
    }

    [HttpPut("organization-types/{id}")]
    public async Task<IActionResult> UpdateOrganizationType(
        Guid id,
        UpdateOrganizationTypeRequest request,
        [FromServices] IValidator<UpdateOrganizationTypeRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var organizationType = await _db.OrganizationTypes.FirstOrDefaultAsync(o => o.Id == id, ct);
        if (organizationType == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نوع سازمان الزامی است." });

        if (await _db.OrganizationTypes.IgnoreQueryFilters()
            .AnyAsync(o => o.Id != id && o.Name == name, ct))
            return Conflict(new { message = "نوع سازمانی با این نام قبلاً ثبت شده است." });

        organizationType.Name = name;
        organizationType.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی نوع سازمان با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { organizationType.Id, organizationType.Name, organizationType.Description });
    }

    // CurrentSoftwares
    [HttpGet("current-softwares")]
    public async Task<IActionResult> GetCurrentSoftwares()
    {
        var items = await _db.CurrentSoftwares
            .Select(c => new { c.Id, c.Name, c.Description })
            .OrderBy(c => c.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("current-softwares")]
    public async Task<IActionResult> CreateCurrentSoftware(
        CreateCurrentSoftwareRequest request,
        [FromServices] IValidator<CreateCurrentSoftwareRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نرم‌افزار الزامی است." });

        if (await _db.CurrentSoftwares.IgnoreQueryFilters().AnyAsync(c => c.Name == name, ct))
            return Conflict(new { message = "نرم‌افزاری با این نام قبلاً ثبت شده است." });

        var currentSoftware = new CurrentSoftware
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.CurrentSoftwares.Add(currentSoftware);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت نرم‌افزار با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/current-softwares/{currentSoftware.Id}",
            new { currentSoftware.Id, currentSoftware.Name, currentSoftware.Description });
    }

    [HttpPut("current-softwares/{id}")]
    public async Task<IActionResult> UpdateCurrentSoftware(
        Guid id,
        UpdateCurrentSoftwareRequest request,
        [FromServices] IValidator<UpdateCurrentSoftwareRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var currentSoftware = await _db.CurrentSoftwares.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (currentSoftware == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نرم‌افزار الزامی است." });

        if (await _db.CurrentSoftwares.IgnoreQueryFilters()
            .AnyAsync(c => c.Id != id && c.Name == name, ct))
            return Conflict(new { message = "نرم‌افزاری با این نام قبلاً ثبت شده است." });

        currentSoftware.Name = name;
        currentSoftware.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی نرم‌افزار با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { currentSoftware.Id, currentSoftware.Name, currentSoftware.Description });
    }

    // LeadSources
    [HttpGet("lead-sources")]
    public async Task<IActionResult> GetLeadSources()
    {
        var items = await _db.LeadSources
            .Select(l => new { l.Id, l.Name, l.Description })
            .OrderBy(l => l.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("lead-sources")]
    public async Task<IActionResult> CreateLeadSource(
        CreateLeadSourceRequest request,
        [FromServices] IValidator<CreateLeadSourceRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام منبع سرنخ الزامی است." });

        if (await _db.LeadSources.IgnoreQueryFilters().AnyAsync(l => l.Name == name, ct))
            return Conflict(new { message = "منبع سرنخی با این نام قبلاً ثبت شده است." });

        var leadSource = new LeadSource
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.LeadSources.Add(leadSource);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت منبع سرنخ با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/lead-sources/{leadSource.Id}",
            new { leadSource.Id, leadSource.Name, leadSource.Description });
    }

    [HttpPut("lead-sources/{id}")]
    public async Task<IActionResult> UpdateLeadSource(
        Guid id,
        UpdateLeadSourceRequest request,
        [FromServices] IValidator<UpdateLeadSourceRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var leadSource = await _db.LeadSources.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (leadSource == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام منبع سرنخ الزامی است." });

        if (await _db.LeadSources.IgnoreQueryFilters()
            .AnyAsync(l => l.Id != id && l.Name == name, ct))
            return Conflict(new { message = "منبع سرنخی با این نام قبلاً ثبت شده است." });

        leadSource.Name = name;
        leadSource.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی منبع سرنخ با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { leadSource.Id, leadSource.Name, leadSource.Description });
    }

    // FollowUpResults
    [HttpGet("follow-up-results")]
    public async Task<IActionResult> GetFollowUpResults()
    {
        var items = await _db.FollowUpResults
            .Select(f => new { f.Id, f.Name, f.Description })
            .OrderBy(f => f.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("follow-up-results")]
    public async Task<IActionResult> CreateFollowUpResult(
        CreateFollowUpResultRequest request,
        [FromServices] IValidator<CreateFollowUpResultRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نتیجه پیگیری الزامی است." });

        if (await _db.FollowUpResults.IgnoreQueryFilters().AnyAsync(f => f.Name == name, ct))
            return Conflict(new { message = "نتیجه پیگیری با این نام قبلاً ثبت شده است." });

        var followUpResult = new FollowUpResult
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.FollowUpResults.Add(followUpResult);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت نتیجه پیگیری با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/follow-up-results/{followUpResult.Id}",
            new { followUpResult.Id, followUpResult.Name, followUpResult.Description });
    }

    [HttpPut("follow-up-results/{id}")]
    public async Task<IActionResult> UpdateFollowUpResult(
        Guid id,
        UpdateFollowUpResultRequest request,
        [FromServices] IValidator<UpdateFollowUpResultRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var followUpResult = await _db.FollowUpResults.FirstOrDefaultAsync(f => f.Id == id, ct);
        if (followUpResult == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام نتیجه پیگیری الزامی است." });

        if (await _db.FollowUpResults.IgnoreQueryFilters()
            .AnyAsync(f => f.Id != id && f.Name == name, ct))
            return Conflict(new { message = "نتیجه پیگیری با این نام قبلاً ثبت شده است." });

        followUpResult.Name = name;
        followUpResult.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی نتیجه پیگیری با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { followUpResult.Id, followUpResult.Name, followUpResult.Description });
    }

    // LossReasons
    [HttpGet("loss-reasons")]
    public async Task<IActionResult> GetLossReasons()
    {
        var items = await _db.LossReasons
            .Select(l => new { l.Id, l.Name, l.Description })
            .OrderBy(l => l.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("loss-reasons")]
    public async Task<IActionResult> CreateLossReason(
        CreateLossReasonRequest request,
        [FromServices] IValidator<CreateLossReasonRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام دلیل عدم موفقیت الزامی است." });

        if (await _db.LossReasons.IgnoreQueryFilters().AnyAsync(l => l.Name == name, ct))
            return Conflict(new { message = "دلیل عدم موفقیتی با این نام قبلاً ثبت شده است." });

        var lossReason = new LossReason
        {
            Name = name,
            Description = NormalizeOptional(request.Description)
        };
        _db.LossReasons.Add(lossReason);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت دلیل عدم موفقیت با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/loss-reasons/{lossReason.Id}",
            new { lossReason.Id, lossReason.Name, lossReason.Description });
    }

    [HttpPut("loss-reasons/{id}")]
    public async Task<IActionResult> UpdateLossReason(
        Guid id,
        UpdateLossReasonRequest request,
        [FromServices] IValidator<UpdateLossReasonRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var lossReason = await _db.LossReasons.FirstOrDefaultAsync(l => l.Id == id, ct);
        if (lossReason == null) return NotFound();

        var name = request.Name.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام دلیل عدم موفقیت الزامی است." });

        if (await _db.LossReasons.IgnoreQueryFilters()
            .AnyAsync(l => l.Id != id && l.Name == name, ct))
            return Conflict(new { message = "دلیل عدم موفقیتی با این نام قبلاً ثبت شده است." });

        lossReason.Name = name;
        lossReason.Description = NormalizeOptional(request.Description);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی دلیل عدم موفقیت با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { lossReason.Id, lossReason.Name, lossReason.Description });
    }

    // CRMStatuses
    [HttpGet("crm-statuses")]
    public async Task<IActionResult> GetCRMStatuses()
    {
        var items = await _db.CRMStatuses
            .Select(c => new { c.Id, c.Name, c.Description, c.Color, c.SortOrder })
            .OrderBy(c => c.SortOrder)
            .ToListAsync();
        return Ok(items);
    }

    [HttpPost("crm-statuses")]
    public async Task<IActionResult> CreateCRMStatus(
        CreateCRMStatusRequest request,
        [FromServices] IValidator<CreateCRMStatusRequest> validator,
        CancellationToken ct)
    {
        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var name = request.Name.Trim();
        var color = request.Color.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام وضعیت الزامی است." });
        if (string.IsNullOrWhiteSpace(color))
            return BadRequest(new { message = "رنگ نمایشی وضعیت الزامی است." });

        if (await _db.CRMStatuses.IgnoreQueryFilters().AnyAsync(c => c.Name == name, ct))
            return Conflict(new { message = "وضعیتی با این نام قبلاً ثبت شده است." });

        var status = new CRMStatus
        {
            Name = name,
            Description = NormalizeOptional(request.Description),
            Color = color,
            SortOrder = request.SortOrder
        };
        _db.CRMStatuses.Add(status);
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "ثبت وضعیت با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Created($"/api/base-data/crm-statuses/{status.Id}",
            new { status.Id, status.Name, status.Description, status.Color, status.SortOrder });
    }

    [HttpPut("crm-statuses/{id}")]
    public async Task<IActionResult> UpdateCRMStatus(
        Guid id,
        UpdateCRMStatusRequest request,
        [FromServices] IValidator<UpdateCRMStatusRequest> validator,
        CancellationToken ct)
    {
        if (id == Guid.Empty || id != request.Id)
            return BadRequest(new { message = "شناسه نامعتبر است." });

        var validation = await validator.ValidateAsync(request, ct);
        if (!validation.IsValid) return BadRequest(validation.Errors.Select(e => e.ErrorMessage));

        var status = await _db.CRMStatuses.FirstOrDefaultAsync(c => c.Id == id, ct);
        if (status == null) return NotFound();

        var name = request.Name.Trim();
        var color = request.Color.Trim();
        if (string.IsNullOrWhiteSpace(name))
            return BadRequest(new { message = "نام وضعیت الزامی است." });
        if (string.IsNullOrWhiteSpace(color))
            return BadRequest(new { message = "رنگ نمایشی وضعیت الزامی است." });

        if (await _db.CRMStatuses.IgnoreQueryFilters()
            .AnyAsync(c => c.Id != id && c.Name == name, ct))
            return Conflict(new { message = "وضعیتی با این نام قبلاً ثبت شده است." });

        status.Name = name;
        status.Description = NormalizeOptional(request.Description);
        status.Color = color;
        status.SortOrder = request.SortOrder;
        if (!await TrySaveAsync(ct))
            return Conflict(new { message = "به‌روزرسانی وضعیت با خطا مواجه شد؛ داده تکراری یا نامعتبر است." });

        return Ok(new { status.Id, status.Name, status.Description, status.Color, status.SortOrder });
    }

    private async Task<bool> TrySaveAsync(CancellationToken ct)
    {
        try
        {
            await _db.SaveChangesAsync(ct);
            return true;
        }
        catch (DbUpdateException)
        {
            return false;
        }
    }

    private static string? NormalizeOptional(string? value) =>
        string.IsNullOrWhiteSpace(value) ? null : value.Trim();
}
