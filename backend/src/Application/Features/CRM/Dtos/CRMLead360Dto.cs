namespace CRM.Application.Features.CRM.Dtos;

public class CRMLead360Dto
{
    public CRMLeadDto Lead { get; set; } = new();
    public List<CRMContactDto> Contacts { get; set; } = new();
    public List<CRMFollowUpDto> FollowUps { get; set; } = new();
    public List<CRMDemoMeetingDto> DemoMeetings { get; set; } = new();
    public List<CRMLeadAssignmentDto> Assignments { get; set; } = new();
    public List<CRMStatusHistoryDto> StatusHistory { get; set; } = new();
    public List<CRMLeadTimelineItemDto> Timeline { get; set; } = new();
}

public class CRMLeadTimelineItemDto
{
    public string Type { get; set; } = string.Empty;
    public Guid? EntityId { get; set; }
    public DateTime Timestamp { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string? ActorName { get; set; }
    public string? Status { get; set; }
}
