namespace CRM.Application.Features.CRM.Dtos;

public class CRMStatusHistoryDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public Guid FromStatusId { get; set; }
    public string FromStatusName { get; set; } = string.Empty;
    public Guid ToStatusId { get; set; }
    public string ToStatusName { get; set; } = string.Empty;
    public Guid? LossReasonId { get; set; }
    public string? LossReasonName { get; set; }
    public string? Reason { get; set; }
    public Guid? ChangedByUserId { get; set; }
    public string? ChangedByUserName { get; set; }
    public DateTime ChangedAt { get; set; }
}

public class CreateCRMStatusHistoryRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid FromStatusId { get; set; }
    public Guid ToStatusId { get; set; }
    public string? Reason { get; set; }
    public Guid? ChangedByUserId { get; set; }
}
