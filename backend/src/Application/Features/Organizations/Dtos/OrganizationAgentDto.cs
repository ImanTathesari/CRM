namespace CRM.Application.Features.Organizations.Dtos;

public class OrganizationAgentDto : BaseDto
{
    public Guid OrganizationId { get; set; }
    public string OrganizationName { get; set; } = string.Empty;
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
    public bool IsPrimary { get; set; }
}

public class CreateOrganizationAgentRequest : BaseCreateRequest
{
    public Guid OrganizationId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
    public bool IsPrimary { get; set; }
}

public class UpdateOrganizationAgentRequest : BaseUpdateRequest
{
    public Guid OrganizationId { get; set; }
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
    public bool IsPrimary { get; set; }
}
