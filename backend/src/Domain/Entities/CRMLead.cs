using CRM.Domain.Common;
using CRM.Domain.Enums;

namespace CRM.Domain.Entities;

public class CRMLead : BaseEntity, ISoftDeletable, IAuditable
{
    public string Code { get; set; } = string.Empty;
    public Guid OrganizationId { get; set; }
    public Guid? AgentId { get; set; }
    public Guid LeadSourceId { get; set; }
    public LeadTemperature Temperature { get; set; } = LeadTemperature.Cold;
    public int ExpertCount { get; set; }
    public string? DataVolume { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid? CreatedByUserId { get; set; }
    public Guid StatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? StatusDescription { get; set; }
    public DateTime? FirstContactAt { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public Organization Organization { get; set; } = null!;
    public OrganizationAgent? Agent { get; set; }
    public LeadSource LeadSource { get; set; } = null!;
    public CurrentSoftware? CurrentSoftware { get; set; }
    public User? AssignedUser { get; set; }
    public User? CreatedByUser { get; set; }
    public CRMStatus Status { get; set; } = null!;
    public LossReason? LossReason { get; set; }

    public ICollection<CRMFollowUp> FollowUps { get; set; } = new List<CRMFollowUp>();
    public ICollection<CRMContact> Contacts { get; set; } = new List<CRMContact>();
    public ICollection<CRMDemoMeeting> DemoMeetings { get; set; } = new List<CRMDemoMeeting>();
    public ICollection<CRMLeadAssignment> Assignments { get; set; } = new List<CRMLeadAssignment>();
    public ICollection<CRMStatusHistory> StatusHistories { get; set; } = new List<CRMStatusHistory>();
}
