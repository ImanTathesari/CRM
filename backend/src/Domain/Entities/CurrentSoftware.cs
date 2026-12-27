using CRM.Domain.Common;

namespace CRM.Domain.Entities;

public class CurrentSoftware : BaseEntity, ISoftDeletable
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }
}
