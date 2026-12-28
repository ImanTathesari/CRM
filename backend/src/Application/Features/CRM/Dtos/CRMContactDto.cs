namespace CRM.Application.Features.CRM.Dtos;

public class CRMContactDto : BaseDto
{
    public Guid CRMLeadId { get; set; }
    public Guid OrganizationAgentId { get; set; }
    public string OrganizationAgentName { get; set; } = string.Empty;
    public string? OrganizationAgentMobile { get; set; }
    public string? OrganizationAgentRoleTitle { get; set; }
    public DateTime ContactAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string FollowUpResultName { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
}

public class CreateCRMContactRequest : BaseCreateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid OrganizationAgentId { get; set; }
    public DateTime ContactAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string? Notes { get; set; }
}

public class UpdateCRMContactRequest : BaseUpdateRequest
{
    public Guid CRMLeadId { get; set; }
    public Guid OrganizationAgentId { get; set; }
    public DateTime ContactAt { get; set; }
    public Guid FollowUpResultId { get; set; }
    public string? Notes { get; set; }
}
