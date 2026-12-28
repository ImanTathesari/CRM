namespace CRM.Application.Features.Dashboard.Dtos;

public class DashboardQueryRequest
{
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }
    public Guid? AssignedUserId { get; set; }
    public Guid? DepartmentId { get; set; }
    public Guid? OrganizationTypeId { get; set; }
    public Guid? ProvinceId { get; set; }
}

public class DashboardStatsDto
{
    public int TotalActiveCustomers { get; set; }
    public int NewCustomersInRange { get; set; }
    public int TodaysFollowUps { get; set; }
    public int OverdueFollowUps { get; set; }
    public int DemoMeetingsInRange { get; set; }
    public double ConversionRate { get; set; }
}

public class StatusDistributionDto
{
    public string StatusName { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class ActivityTrendDto
{
    public string Date { get; set; } = string.Empty;
    public int NewCustomers { get; set; }
    public int Calls { get; set; }
    public int FollowUps { get; set; }
}

public class AgentPerformanceDto
{
    public Guid UserId { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string? DepartmentName { get; set; }
    public int LeadsCount { get; set; }
    public int SuccessfulCount { get; set; }
    public double ConversionRate { get; set; }
}

public class DistributionItemDto
{
    public string Name { get; set; } = string.Empty;
    public int Count { get; set; }
}

public class DashboardDto
{
    public DashboardStatsDto Stats { get; set; } = new();
    public List<StatusDistributionDto> StatusDistribution { get; set; } = new();
    public List<ActivityTrendDto> ActivityTrend { get; set; } = new();
    public List<AgentPerformanceDto> AgentPerformance { get; set; } = new();
    public List<DistributionItemDto> LossReasonDistribution { get; set; } = new();
    public List<DistributionItemDto> ProvinceDistribution { get; set; } = new();
}
