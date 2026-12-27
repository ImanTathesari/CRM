using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class CRMContact : BaseEntity, ISoftDeletable
{
    public Guid CRMLeadId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public CRMLead CRMLead { get; set; } = null!;
}
