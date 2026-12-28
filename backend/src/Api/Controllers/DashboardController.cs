using CRM.Application.Features.Dashboard.Dtos;
using CRM.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/dashboard")]
[Authorize]
public class DashboardController : ControllerBase
{
    private readonly DashboardService _dashboard;

    public DashboardController(DashboardService dashboard)
    {
        _dashboard = dashboard;
    }

    /// <summary>
    /// Returns dashboard KPI cards and analytical chart data.
    /// All data is filtered server-side by row-level access:
    /// Admin sees all, Manager sees own team + self, User sees self only.
    /// </summary>
    [HttpGet]
    public async Task<IActionResult> Get(
        [FromQuery] DashboardQueryRequest request,
        CancellationToken ct = default)
    {
        var result = await _dashboard.GetDashboardAsync(request, User, ct);
        return Ok(result);
    }
}
