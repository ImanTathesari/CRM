using CRM.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-demo-meetings")]
[Authorize]
public class CRMDemoMeetingController : ControllerBase
{
    private readonly IAppDbContext _db;

    public CRMDemoMeetingController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMDemoMeetings
            .Select(d => new
            {
                d.Id,
                d.CRMLeadId,
                d.MeetingAt,
                d.PresenterUserId,
                d.Status,
                d.Result,
                d.Notes
            })
            .OrderByDescending(d => d.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMDemoMeetings
            .Where(d => d.Id == id)
            .Select(d => new
            {
                d.Id,
                d.CRMLeadId,
                d.MeetingAt,
                d.PresenterUserId,
                d.Status,
                d.Result,
                d.Notes
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
