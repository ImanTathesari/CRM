namespace CRM.Application.Features.CRM.Dtos;

public class CRMDemoMeetingDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public string CRMLeadCode { get; set; } = string.Empty;
    public string OrganizationName { get; set; } = string.Empty;
    public Guid? OrganizationAgentId { get; set; }
    public string? OrganizationAgentName { get; set; }
    public string? OrganizationAgentMobile { get; set; }
    public string? OrganizationAgentRoleTitle { get; set; }
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public string? PresenterUserName { get; set; }
    public DemoMeetingStatus Status { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
}

public class CreateCRMDemoMeetingRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid? OrganizationAgentId { get; set; }
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus Status { get; set; } = DemoMeetingStatus.Scheduled;
    public string? Result { get; set; }
    public string? Notes { get; set; }
}

public class UpdateCRMDemoMeetingRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid? OrganizationAgentId { get; set; }
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus Status { get; set; } = DemoMeetingStatus.Scheduled;
    public string? Result { get; set; }
    public string? Notes { get; set; }
}

public class RecordCRMDemoMeetingResultRequest
{
    public DemoMeetingStatus Status { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
}

public class RescheduleCRMDemoMeetingRequest
{
    public DateTime MeetingAt { get; set; }
}

public class CancelCRMDemoMeetingRequest
{
    public string? Reason { get; set; }
    public string? Notes { get; set; }
}
