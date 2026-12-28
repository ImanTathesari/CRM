namespace CRM.Application.Features.CRM.Dtos;

public class CRMLeadAssignmentDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public string CRMLeadCode { get; set; } = string.Empty;
    public string OrganizationName { get; set; } = string.Empty;
    public Guid FromUserId { get; set; }
    public string FromUserName { get; set; } = string.Empty;
    public Guid ToUserId { get; set; }
    public string ToUserName { get; set; } = string.Empty;
    public string? Reason { get; set; }
    public bool TransferOpenFollowUps { get; set; }
    public DateTime AssignedAt { get; set; }
}

public class CreateCRMLeadAssignmentRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
    public bool TransferOpenFollowUps { get; set; } = true;
}

public class UpdateCRMLeadAssignmentRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
    public bool TransferOpenFollowUps { get; set; } = true;
}
