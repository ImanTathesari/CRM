using System.Security.Claims;
using CRM.Application.Common.Dtos;
using CRM.Application.Features.Reports.Dtos;
using Microsoft.AspNetCore.Http;

namespace CRM.Api.Services;

public interface IReportService
{
    Task<PagedResult<MarketingReportRowDto>> GetMarketingReportAsync(
        MarketingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
    Task<byte[]> ExportMarketingReportExcelAsync(
        MarketingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);

    Task<PagedResult<CallFollowUpRowDto>> GetCallFollowUpReportAsync(
        CallFollowUpReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
    Task<byte[]> ExportCallFollowUpReportExcelAsync(
        CallFollowUpReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);

    Task<PagedResult<EmployeePerformanceRowDto>> GetEmployeePerformanceReportAsync(
        EmployeePerformanceQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
    Task<byte[]> ExportEmployeePerformanceReportExcelAsync(
        EmployeePerformanceQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);

    Task<PagedResult<CustomerStatusRowDto>> GetCustomerStatusReportAsync(
        CustomerStatusReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
    Task<byte[]> ExportCustomerStatusReportExcelAsync(
        CustomerStatusReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);

    Task<PagedResult<DemoMeetingRowDto>> GetDemoMeetingReportAsync(
        DemoMeetingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
    Task<byte[]> ExportDemoMeetingReportExcelAsync(
        DemoMeetingReportQueryRequest request, ClaimsPrincipal user, CancellationToken ct = default);
}
