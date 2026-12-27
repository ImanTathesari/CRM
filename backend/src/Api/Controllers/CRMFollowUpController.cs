using CRM.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-follow-ups")]
[Authorize]
public class CRMFollowUpController : ControllerBase
{
    private readonly IAppDbContext _db;

    public CRMFollowUpController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMFollowUps
            .Include(f => f.FollowUpResult)
            .Select(f => new
            {
                f.Id,
                f.CRMLeadId,
                f.SequenceNumber,
                f.ScheduledAt,
                f.CompletedAt,
                f.FollowUpResultId,
                ResultName = f.FollowUpResult.Name,
                f.Status,
                f.Notes
            })
            .OrderByDescending(f => f.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMFollowUps
            .Include(f => f.FollowUpResult)
            .Where(f => f.Id == id)
            .Select(f => new
            {
                f.Id,
                f.CRMLeadId,
                f.SequenceNumber,
                f.ScheduledAt,
                f.CompletedAt,
                f.FollowUpResultId,
                ResultName = f.FollowUpResult.Name,
                f.Status,
                f.Notes
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
