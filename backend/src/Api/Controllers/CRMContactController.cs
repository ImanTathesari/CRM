using CRM.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/crm-contacts")]
[Authorize]
public class CRMContactController : ControllerBase
{
    private readonly IAppDbContext _db;

    public CRMContactController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.CRMContacts
            .Select(c => new
            {
                c.Id,
                c.CRMLeadId,
                c.FullName,
                c.RoleTitle,
                c.Mobile,
                c.Email
            })
            .OrderByDescending(c => c.Id)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.CRMContacts
            .Where(c => c.Id == id)
            .Select(c => new
            {
                c.Id,
                c.CRMLeadId,
                c.FullName,
                c.RoleTitle,
                c.Mobile,
                c.Email
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
