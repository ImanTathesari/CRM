namespace CRM.Application.Features.CRM.Dtos;

public class CRMLeadAssignmentDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
    public DateTime AssignedAt { get; set; }
}

public class CreateCRMLeadAssignmentRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
}

public class UpdateCRMLeadAssignmentRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid FromUserId { get; set; }
    public Guid ToUserId { get; set; }
    public string? Reason { get; set; }
}
