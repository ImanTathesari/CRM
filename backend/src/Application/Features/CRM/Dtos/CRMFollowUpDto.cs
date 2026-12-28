using CRM.Domain.Enums;

namespace CRM.Application.Features.CRM.Dtos;

public class CRMFollowUpDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public string CRMLeadCode { get; set; } = string.Empty;
    public string OrganizationName { get; set; } = string.Empty;
    public int SequenceNumber { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string FollowUpResultName { get; set; } = string.Empty;
    public FollowUpStatus Status { get; set; }
    public string? Notes { get; set; }
    public Guid? AssignedUserId { get; set; }
    public string? AssignedUserName { get; set; }
}

public class CreateCRMFollowUpRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public DateTime ScheduledAt { get; set; }
    public string? Notes { get; set; }
    public Guid? AssignedUserId { get; set; }
}

public class CompleteCRMFollowUpRequest
{
    public DateTime CompletedAt { get; set; } = DateTime.UtcNow;
    public Guid FollowUpResultId { get; set; }
    public string? Notes { get; set; }
    public bool ScheduleNext { get; set; }
    public DateTime? NextScheduledAt { get; set; }
    public string? NextNotes { get; set; }
}

public class RescheduleCRMFollowUpRequest
{
    public DateTime ScheduledAt { get; set; }
}

public class UpdateCRMFollowUpRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public FollowUpStatus Status { get; set; }
    public string? Notes { get; set; }
    public Guid? AssignedUserId { get; set; }
}
