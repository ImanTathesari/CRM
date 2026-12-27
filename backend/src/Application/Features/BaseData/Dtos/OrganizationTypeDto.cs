namespace CRM.Application.Features.BaseData.Dtos;

public class OrganizationTypeDto : BaseDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class CreateOrganizationTypeRequest : BaseCreateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateOrganizationTypeRequest : BaseUpdateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
