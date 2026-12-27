using CRM.Application.Interfaces;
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

    public CRMLeadAssignmentController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMLeadAssignments
            .Select(a => new
            {
                a.Id,
                a.CRMLeadId,
                a.FromUserId,
                a.ToUserId,
                a.Reason,
                a.AssignedAt
            })
            .OrderByDescending(a => a.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMLeadAssignments
            .Where(a => a.Id == id)
            .Select(a => new
            {
                a.Id,
                a.CRMLeadId,
                a.FromUserId,
                a.ToUserId,
                a.Reason,
                a.AssignedAt
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
