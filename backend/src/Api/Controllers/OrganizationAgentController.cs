using CRM.Application.Interfaces;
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

    public OrganizationAgentController(IAppDbContext db)
    {
        _db = db;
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
}
