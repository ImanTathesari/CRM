using CRM.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/organizations")]
[Authorize]
public class OrganizationController : ControllerBase
{
    private readonly IAppDbContext _db;

    public OrganizationController(IAppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var items = await _db.Organizations
            .Include(o => o.OrganizationType)
            .Include(o => o.Province)
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.OrganizationTypeId,
                OrganizationTypeName = o.OrganizationType.Name,
                o.ProvinceId,
                ProvinceName = o.Province.Name,
                o.Website,
                o.Address,
                o.Phone
            })
            .OrderBy(o => o.Name)
            .ToListAsync();
        return Ok(items);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var item = await _db.Organizations
            .Include(o => o.OrganizationType)
            .Include(o => o.Province)
            .Where(o => o.Id == id)
            .Select(o => new
            {
                o.Id,
                o.Name,
                o.OrganizationTypeId,
                OrganizationTypeName = o.OrganizationType.Name,
                o.ProvinceId,
                ProvinceName = o.Province.Name,
                o.Website,
                o.Address,
                o.Phone
            })
            .FirstOrDefaultAsync();
        if (item == null) return NotFound();
        return Ok(item);
    }
}
