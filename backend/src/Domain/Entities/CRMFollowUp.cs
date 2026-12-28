using CRM.Domain.Common;
using CRM.Domain.Enums;

namespace CRM.Domain.Entities;

public class CRMFollowUp : BaseEntity, ISoftDeletable, IAuditable
{
    public Guid CRMLeadId { get; set; }
    public int SequenceNumber { get; set; }
    public DateTime ScheduledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public FollowUpStatus Status { get; set; } = FollowUpStatus.Open;
    public string? Notes { get; set; }
    public Guid? AssignedUserId { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CRMLead CRMLead { get; set; } = null!;
    public FollowUpResult FollowUpResult { get; set; } = null!;
    public User? AssignedUser { get; set; }
}
