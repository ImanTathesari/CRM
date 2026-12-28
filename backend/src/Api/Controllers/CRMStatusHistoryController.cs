using CRM.Api.Projections;
using CRM.Api.Security;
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
    public async Task<IActionResult> GetAll([FromQuery] Guid? leadId, CancellationToken ct)
    {
        if (leadId.HasValue && leadId != Guid.Empty)
        {
            var access = await _db.EnsureLeadAccessAsync(User, leadId.Value, ct);
            if (access != null) return access;
        }

        var accessibleLeadIds = await _db.GetAccessibleLeadIdsAsync(User, ct);
        var query = _db.CRMStatusHistories
            .AsNoTracking()
            .Where(h => accessibleLeadIds.Contains(h.CRMLeadId));

        if (leadId.HasValue && leadId != Guid.Empty)
        {
            query = query.Where(h => h.CRMLeadId == leadId.Value);
        }

        var items = await query
            .OrderByDescending(h => h.ChangedAt)
            .ThenByDescending(h => h.Id)
            .ToDto()
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id, CancellationToken ct)
    {
        var item = await _db.CRMStatusHistories
            .AsNoTracking()
            .Where(h => h.Id == id)
            .ToDto()
            .FirstOrDefaultAsync(ct);

        if (item == null) return NotFound();

        var access = await _db.EnsureLeadAccessAsync(User, item.CRMLeadId, ct);
        if (access != null) return access;
        return Ok(item);
    }
}
