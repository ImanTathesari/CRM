using CRM.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-status-history")]
[Authorize]
public class CRMStatusHistoryController : ControllerBase
{
    private readonly IAppDbContext _db;

    public CRMStatusHistoryController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMStatusHistories
            .Select(h => new
            {
                h.Id,
                h.CRMLeadId,
                h.FromStatusId,
                h.ToStatusId,
                h.Reason,
                h.ChangedByUserId,
                h.ChangedAt
            })
            .OrderByDescending(h => h.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMStatusHistories
            .Where(h => h.Id == id)
            .Select(h => new
            {
                h.Id,
                h.CRMLeadId,
                h.FromStatusId,
                h.ToStatusId,
                h.Reason,
                h.ChangedByUserId,
                h.ChangedAt
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
