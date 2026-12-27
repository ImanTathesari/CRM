namespace CRM.Application.Features.CRM.Dtos;

public class CRMLeadDto : BaseDto
{
    public string Code { get; set; } = string.Empty;
    public Guid OrganizationId { get; set; }
    public string OrganizationName { get; set; } = string.Empty;
    public string OrganizationTypeName { get; set; } = string.Empty;
    public Guid OrganizationTypeId { get; set; }
    public Guid ProvinceId { get; set; }
    public string ProvinceName { get; set; } = string.Empty;
    public string? OrganizationPhone { get; set; }
    public string? OrganizationAddress { get; set; }
    public string? OrganizationWebsite { get; set; }

    public Guid? AgentId { get; set; }
    public string? AgentFullName { get; set; }
    public string? AgentMobile { get; set; }
    public string? AgentRoleTitle { get; set; }
    public string? AgentEmail { get; set; }

    public Guid LeadSourceId { get; set; }
    public string LeadSourceName { get; set; } = string.Empty;
    public LeadTemperature Temperature { get; set; }
    public int ExpertCount { get; set; }
    public string? DataVolume { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public string? CurrentSoftwareName { get; set; }
    public Guid? AssignedUserId { get; set; }
    public string? AssignedUserName { get; set; }
    public Guid StatusId { get; set; }
    public string StatusName { get; set; } = string.Empty;
    public string StatusColor { get; set; } = string.Empty;
    public int StatusSortOrder { get; set; }
    public bool StatusIsClosed { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? LossReasonName { get; set; }
    public string? StatusDescription { get; set; }

    public DateTime? NextFollowUpAt { get; set; }
    public bool IsStagnant { get; set; }
    public DateTime? FirstContactAt { get; set; }
    public int FollowUpCount { get; set; }
    public int DemoMeetingCount { get; set; }
}

public class CRMLeadQueryRequest
{
    public string? Search { get; set; }
    public Guid? StatusId { get; set; }
    public Guid? OrganizationTypeId { get; set; }
    public Guid? ProvinceId { get; set; }
    public Guid? LeadSourceId { get; set; }
    public LeadTemperature? Temperature { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public bool? StagnantOnly { get; set; }
    public string? SortBy { get; set; } = "createdAt";
    public string? SortDir { get; set; } = "desc";
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}

public class CRMStatusCountDto
{
    public Guid StatusId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int SortOrder { get; set; }
    public bool IsClosed { get; set; }
    public int Count { get; set; }
}

public class CRMLeadPipelineResponse : PagedResult<CRMLeadDto>
{
    public int AllCount { get; set; }
    public List<CRMStatusCountDto> StatusCounts { get; set; } = new();
}

public class ActiveLeadSummaryDto
{
    public Guid Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string StatusName { get; set; } = string.Empty;
    public string StatusColor { get; set; } = string.Empty;
    public string? AssignedUserName { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class ActiveLeadWarningResponse
{
    public bool HasActiveLead { get; set; }
    public List<ActiveLeadSummaryDto> ActiveLeads { get; set; } = new();
}

public class CreateCRMLeadRequest : BaseCreateRequest
{
    public string? Code { get; set; }
    public Guid OrganizationId { get; set; }
    public Guid? AgentId { get; set; }
    public Guid LeadSourceId { get; set; }
    public LeadTemperature Temperature { get; set; } = LeadTemperature.Cold;
    public int ExpertCount { get; set; }
    public string? DataVolume { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid? StatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? StatusDescription { get; set; }
}

public class UpdateCRMLeadRequest : BaseUpdateRequest
{
    public string? Code { get; set; }
    public Guid OrganizationId { get; set; }
    public Guid? AgentId { get; set; }
    public Guid LeadSourceId { get; set; }
    public LeadTemperature Temperature { get; set; }
    public int ExpertCount { get; set; }
    public string? DataVolume { get; set; }
    public Guid? CurrentSoftwareId { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid StatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? StatusDescription { get; set; }
}

public class ChangeLeadStatusRequest
{
    public Guid StatusId { get; set; }
    public Guid? LossReasonId { get; set; }
    public string? StatusDescription { get; set; }
}
