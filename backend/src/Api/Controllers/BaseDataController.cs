using CRM.Application.Interfaces;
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
}
