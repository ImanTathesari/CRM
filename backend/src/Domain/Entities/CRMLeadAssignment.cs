using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class CRMLeadAssignment : BaseEntity, ISoftDeletable
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
    public bool TransferOpenFollowUps { get; set; } = true;
    public DateTime AssignedAt { get; set; } = DateTime.UtcNow;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CRMLead CRMLead { get; set; } = null!;
    public User FromUser { get; set; } = null!;
    public User ToUser { get; set; } = null!;
}
