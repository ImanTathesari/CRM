namespace CRM.Application.Features.Organizations.Dtos;

public class OrganizationDto : BaseDto
{
    public string Name { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public string OrganizationTypeName { get; set; } = string.Empty;
    public string? Website { get; set; }
    public Guid ProvinceId { get; set; }
    public string ProvinceName { get; set; } = string.Empty;
    public string? Address { get; set; }
    public string? Phone { get; set; }
}

public class CreateOrganizationRequest : BaseCreateRequest
{
    public string Name { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public string? Website { get; set; }
    public Guid ProvinceId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
}

public class UpdateOrganizationRequest : BaseUpdateRequest
{
    public string Name { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public string? Website { get; set; }
    public Guid ProvinceId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
}

public class QuickCreateOrganizationAgentRequest
{
    public string FullName { get; set; } = string.Empty;
    public string? RoleTitle { get; set; }
    public string? Mobile { get; set; }
    public string? Email { get; set; }
}

public class QuickCreateOrganizationRequest
{
    public string Name { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public string? Website { get; set; }
    public Guid ProvinceId { get; set; }
    public string? Address { get; set; }
    public string? Phone { get; set; }
    public QuickCreateOrganizationAgentRequest? PrimaryAgent { get; set; }
}

public class QuickCreateOrganizationResponse
{
    public OrganizationDto Organization { get; set; } = null!;
    public OrganizationAgentDto? PrimaryAgent { get; set; }
}
