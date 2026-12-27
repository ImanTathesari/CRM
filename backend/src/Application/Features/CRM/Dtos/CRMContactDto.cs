namespace CRM.Application.Features.CRM.Dtos;

public class CRMContactDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
}

public class CreateCRMContactRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
}

public class UpdateCRMContactRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
}
