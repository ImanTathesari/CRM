using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class Organization : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public string? Website { get; set; }
    public Guid ProvinceId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public OrganizationType OrganizationType { get; set; } = null!;
    public Province Province { get; set; } = null!;
    public ICollection<OrganizationAgent> Agents { get; set; } = new List<OrganizationAgent>();
}
