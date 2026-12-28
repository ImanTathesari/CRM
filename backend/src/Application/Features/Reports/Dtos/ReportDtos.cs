using CRM.Domain.Enums;

namespace CRM.Application.Features.Reports.Dtos;

public abstract class ReportQueryRequest
{
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 50;
    public string? SortBy { get; set; }
    public string? SortDir { get; set; } = "desc";
}

/// <summary>
/// Query parameters for the comprehensive marketing report (20 columns, one row per CRMLead).
/// </summary>
public class MarketingReportQueryRequest : ReportQueryRequest
{
    public string? OrganizationName { get; set; }
    public Guid? OrganizationTypeId { get; set; }
    public Guid? ProvinceId { get; set; }
    public Guid? CreatedByUserId { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public Guid? StatusId { get; set; }
    public Guid? LeadSourceId { get; set; }
    public DateTime? FirstContactAtFrom { get; set; }
    public DateTime? FirstContactAtTo { get; set; }
    public DateTime? FollowUpAtFrom { get; set; }
    public DateTime? FollowUpAtTo { get; set; }
    public DateTime? DemoMeetingAtFrom { get; set; }
    public DateTime? DemoMeetingAtTo { get; set; }
}

public class MarketingReportRowDto
{
    public string CreatedByUserName { get; set; } = string.Empty;
    public string OrganizationName { get; set; } = string.Empty;
    public string OrganizationTypeName { get; set; } = string.Empty;
    public string? Website { get; set; }
    public string ProvinceName { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public string AgentFullName { get; set; } = string.Empty;
    public int ExpertCount { get; set; }
    public string? DataVolume { get; set; }
    public string CurrentSoftwareName { get; set; } = string.Empty;
    public string AssignedUserName { get; set; } = string.Empty;
    public DateTime? FirstContactAt { get; set; }
    public DateTime? FirstFollowUpAt { get; set; }
    public string FirstFollowUpResult { get; set; } = string.Empty;
    public DateTime? SecondFollowUpAt { get; set; }
    public string SecondFollowUpResult { get; set; } = string.Empty;
    public string StatusName { get; set; } = string.Empty;
    public DateTime? DemoMeetingAt { get; set; }
    public string? StatusDescription { get; set; }
}

/// <summary>
/// Query parameters for the calls and follow-ups report.
/// </summary>
public class CallFollowUpReportQueryRequest : ReportQueryRequest
{
    public string? CustomerName { get; set; }
    public Guid? UserId { get; set; }
    public string? ActivityType { get; set; } // "تماس" | "پیگیری"
    public Guid? FollowUpResultId { get; set; }
    public DateTime? ActivityAtFrom { get; set; }
    public DateTime? ActivityAtTo { get; set; }
}

public class CallFollowUpRowDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string OrganizationTypeName { get; set; } = string.Empty;
    public string ActivityType { get; set; } = string.Empty;
    public string ResponsibleEmployee { get; set; } = string.Empty;
    public DateTime? ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public string Result { get; set; } = string.Empty;
    public string CompletionStatus { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime ActivityAt { get; set; }
}

/// <summary>
/// Query parameters for the employee performance report.
/// </summary>
public class EmployeePerformanceQueryRequest : ReportQueryRequest
{
    public string? EmployeeName { get; set; }
    public Guid? DepartmentId { get; set; }
}

public class EmployeePerformanceRowDto
{
    public string EmployeeName { get; set; } = string.Empty;
    public string? DepartmentName { get; set; }
    public int CustomersUnderResponsibility { get; set; }
    public int CallsCompleted { get; set; }
    public int FollowUpsCompleted { get; set; }
    public int FollowUpsOpen { get; set; }
    public int FollowUpsOverdue { get; set; }
    public int DemoMeetings { get; set; }
    public int SuccessfulCustomers { get; set; }
    public int UnsuccessfulCustomers { get; set; }
    public double ConversionRate { get; set; }
}

/// <summary>
/// Query parameters for the customer status and loss reasons report.
/// </summary>
public class CustomerStatusReportQueryRequest : ReportQueryRequest
{
    public string? CustomerName { get; set; }
    public Guid? OrganizationTypeId { get; set; }
    public Guid? ProvinceId { get; set; }
    public Guid? LeadSourceId { get; set; }
    public Guid? SpecialistId { get; set; }
    public Guid? StatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public DateTime? LastStatusChangeAtFrom { get; set; }
    public DateTime? LastStatusChangeAtTo { get; set; }
}

public class CustomerStatusRowDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string OrganizationTypeName { get; set; } = string.Empty;
    public string ProvinceName { get; set; } = string.Empty;
    public string LeadSourceName { get; set; } = string.Empty;
    public string Specialist { get; set; } = string.Empty;
    public string CurrentStatus { get; set; } = string.Empty;
    public string? FailureReason { get; set; }
    public DateTime? LastStatusChangeAt { get; set; }
    public string? Description { get; set; }
}

/// <summary>
/// Query parameters for the demo meetings report.
/// </summary>
public class DemoMeetingReportQueryRequest : ReportQueryRequest
{
    public string? CustomerName { get; set; }
    public string? Representative { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus? Status { get; set; }
    public string? Result { get; set; }
    public DateTime? MeetingAtFrom { get; set; }
    public DateTime? MeetingAtTo { get; set; }
}

public class DemoMeetingRowDto
{
    public string CustomerName { get; set; } = string.Empty;
    public string Representative { get; set; } = string.Empty;
    public DateTime MeetingAt { get; set; }
    public string Presenter { get; set; } = string.Empty;
    public string MeetingStatus { get; set; } = string.Empty;
    public string MeetingResult { get; set; } = string.Empty;
    public string? Description { get; set; }
}
