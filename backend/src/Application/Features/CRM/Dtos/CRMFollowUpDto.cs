namespace CRM.Application.Features.CRM.Dtos;

public class CRMFollowUpDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public int SequenceNumber { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string FollowUpResultName { get; set; } = string.Empty;
    public FollowUpStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class CreateCRMFollowUpRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public int SequenceNumber { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public FollowUpStatus Status { get; set; }
    public string? Notes { get; set; }
}

public class UpdateCRMFollowUpRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public int SequenceNumber { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public FollowUpStatus Status { get; set; }
    public string? Notes { get; set; }
}
