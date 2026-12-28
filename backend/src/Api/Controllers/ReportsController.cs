using CRM.Application.Features.Reports.Dtos;
using CRM.Application.Features.Reports;
using CRM.Application.Interfaces;
using CRM.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CRM.Api.Controllers;

[ApiController]
[Route("api/reports")]
[Authorize]
public class ReportsController : ControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService)
    {
        _reportService = reportService;
    }

    // ------------------------------------------------------------------
    // 1. Comprehensive marketing report (20 columns)
    // ------------------------------------------------------------------

    [HttpGet("marketing")]
    public async Task<IActionResult> GetMarketing(
        [FromQuery] MarketingReportQueryRequest request, CancellationToken ct)
    {
        var result = await _reportService.GetMarketingReportAsync(request, User, ct);
        return Ok(result);
    }

    [HttpGet("marketing/excel")]
    public async Task<IActionResult> ExportMarketingExcel(
        [FromQuery] MarketingReportQueryRequest request, CancellationToken ct)
    {
        var bytes = await _reportService.ExportMarketingReportExcelAsync(request, User, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "گزارش-جامع-بازاریابی.xlsx");
    }

    // ------------------------------------------------------------------
    // 2. Calls and follow-ups report
    // ------------------------------------------------------------------

    [HttpGet("calls")]
    public async Task<IActionResult> GetCalls(
        [FromQuery] CallFollowUpReportQueryRequest request, CancellationToken ct)
    {
        var result = await _reportService.GetCallFollowUpReportAsync(request, User, ct);
        return Ok(result);
    }

    [HttpGet("calls/excel")]
    public async Task<IActionResult> ExportCallsExcel(
        [FromQuery] CallFollowUpReportQueryRequest request, CancellationToken ct)
    {
        var bytes = await _reportService.ExportCallFollowUpReportExcelAsync(request, User, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "گزارش-تماس-و-پیگیری.xlsx");
    }

    // ------------------------------------------------------------------
    // 3. Employee performance report
    // ------------------------------------------------------------------

    [HttpGet("performance")]
    public async Task<IActionResult> GetPerformance(
        [FromQuery] EmployeePerformanceQueryRequest request, CancellationToken ct)
    {
        var result = await _reportService.GetEmployeePerformanceReportAsync(request, User, ct);
        return Ok(result);
    }

    [HttpGet("performance/excel")]
    public async Task<IActionResult> ExportPerformanceExcel(
        [FromQuery] EmployeePerformanceQueryRequest request, CancellationToken ct)
    {
        var bytes = await _reportService.ExportEmployeePerformanceReportExcelAsync(request, User, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "گزارش-عملکرد-کارشناسان.xlsx");
    }

    // ------------------------------------------------------------------
    // 4. Customer status and loss reasons report
    // ------------------------------------------------------------------

    [HttpGet("status")]
    public async Task<IActionResult> GetCustomerStatus(
        [FromQuery] CustomerStatusReportQueryRequest request, CancellationToken ct)
    {
        var result = await _reportService.GetCustomerStatusReportAsync(request, User, ct);
        return Ok(result);
    }

    [HttpGet("status/excel")]
    public async Task<IActionResult> ExportCustomerStatusExcel(
        [FromQuery] CustomerStatusReportQueryRequest request, CancellationToken ct)
    {
        var bytes = await _reportService.ExportCustomerStatusReportExcelAsync(request, User, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "گزارش-وضعیت-مشتریان.xlsx");
    }

    // ------------------------------------------------------------------
    // 5. Demo meetings report
    // ------------------------------------------------------------------

    [HttpGet("demo-meetings")]
    public async Task<IActionResult> GetDemoMeetings(
        [FromQuery] DemoMeetingReportQueryRequest request, CancellationToken ct)
    {
        var result = await _reportService.GetDemoMeetingReportAsync(request, User, ct);
        return Ok(result);
    }

    [HttpGet("demo-meetings/excel")]
    public async Task<IActionResult> ExportDemoMeetingsExcel(
        [FromQuery] DemoMeetingReportQueryRequest request, CancellationToken ct)
    {
        var bytes = await _reportService.ExportDemoMeetingReportExcelAsync(request, User, ct);
        return File(bytes,
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            "گزارش-جلسات-دمو.xlsx");
    }
}
