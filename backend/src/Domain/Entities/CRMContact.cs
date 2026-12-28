using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class CRMContact : BaseEntity, ISoftDeletable, IAuditable
{
    public Guid CRMLeadId { get; set; }
    public Guid OrganizationAgentId { get; set; }
    public DateTime ContactAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string? Notes { get; set; }
    public Guid UserId { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CRMLead CRMLead { get; set; } = null!;
    public OrganizationAgent OrganizationAgent { get; set; } = null!;
    public FollowUpResult FollowUpResult { get; set; } = null!;
    public User User { get; set; } = null!;
}
