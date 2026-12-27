namespace CRM.Application.Features.BaseData.Dtos;

public class CRMStatusDto : BaseDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Color { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class CreateCRMStatusRequest : BaseCreateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Color { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}

public class UpdateCRMStatusRequest : BaseUpdateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public string Color { get; set; } = string.Empty;
    public int SortOrder { get; set; }
}
