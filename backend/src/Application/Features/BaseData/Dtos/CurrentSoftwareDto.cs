namespace CRM.Application.Features.BaseData.Dtos;

public class CurrentSoftwareDto : BaseDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class CreateCurrentSoftwareRequest : BaseCreateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateCurrentSoftwareRequest : BaseUpdateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
