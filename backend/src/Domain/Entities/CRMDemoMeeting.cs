using CRM.Domain.Common;
using CRM.Domain.Enums;

namespace CRM.Domain.Entities;

public class CRMDemoMeeting : BaseEntity, ISoftDeletable, IAuditable
{
    public Guid CRMLeadId { get; set; }
    public Guid? OrganizationAgentId { get; set; }
    public DateTime MeetingAt { get; set; }
    public Guid? PresenterUserId { get; set; }
    public DemoMeetingStatus Status { get; set; } = DemoMeetingStatus.Scheduled;
    public string? Result { get; set; }
    public string? Notes { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CRMLead CRMLead { get; set; } = null!;
    public OrganizationAgent? OrganizationAgent { get; set; }
    public User? PresenterUser { get; set; }
}
