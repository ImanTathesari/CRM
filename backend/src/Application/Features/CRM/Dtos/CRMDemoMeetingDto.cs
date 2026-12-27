namespace CRM.Application.Features.CRM.Dtos;

public class CRMDemoMeetingDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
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
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus Status { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
}

public class UpdateCRMDemoMeetingRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus Status { get; set; }
    public string? Result { get; set; }
    public string? Notes { get; set; }
}
