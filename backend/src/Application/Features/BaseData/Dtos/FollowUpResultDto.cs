namespace CRM.Application.Features.BaseData.Dtos;

public class FollowUpResultDto : BaseDto
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class CreateFollowUpResultRequest : BaseCreateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}

public class UpdateFollowUpResultRequest : BaseUpdateRequest
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
}
