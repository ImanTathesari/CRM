using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class CRMStatusHistory : BaseEntity
{
    public Guid CRMLeadId { get; set; }
    public Guid FromStatusId { get; set; }
    public Guid ToStatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? Reason { get; set; }
    public Guid? ChangedByUserId { get; set; }
    public DateTime ChangedAt { get; set; } = DateTime.UtcNow;

    public CRMLead CRMLead { get; set; } = null!;
    public CRMStatus FromStatus { get; set; } = null!;
    public CRMStatus ToStatus { get; set; } = null!;
    public LossReason? LossReason { get; set; }
    public User? ChangedByUser { get; set; }
}
