using CRM.Application.Interfaces;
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

    public CRMLeadController(IAppDbContext db)
    {
        _db = db;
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
}
