using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class OrganizationAgent : BaseEntity, ISoftDeletable
{
    public Guid OrganizationId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
    public bool IsPrimary { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public Organization Organization { get; set; } = null!;
}
