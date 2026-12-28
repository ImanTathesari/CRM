using CRM.Application.Features.CRM.Dtos;
using CRM.Domain.Entities;
using CRM.Domain.Enums;

namespace CRM.Api.Projections;

public static class CrmProjections
{
    public static IQueryable<CRMLeadDto> ToDto(this IQueryable<CRMLead> query) =>
        query.Select(l => new CRMLeadDto
        {
            Id = l.Id,
            CreatedAt = l.CreatedAt,
            Code = l.Code,
            OrganizationId = l.OrganizationId,
            OrganizationName = l.Organization.Name,
            OrganizationTypeName = l.Organization.OrganizationType.Name,
            OrganizationTypeId = l.Organization.OrganizationTypeId,
            ProvinceId = l.Organization.ProvinceId,
            ProvinceName = l.Organization.Province.Name,
            OrganizationPhone = l.Organization.Phone,
            OrganizationAddress = l.Organization.Address,
            OrganizationWebsite = l.Organization.Website,
            AgentId = l.AgentId,
            AgentFullName = l.Agent != null ? l.Agent.FullName : null,
            AgentMobile = l.Agent != null ? l.Agent.Mobile : null,
            AgentRoleTitle = l.Agent != null ? l.Agent.RoleTitle : null,
            AgentEmail = l.Agent != null ? l.Agent.Email : null,
            LeadSourceId = l.LeadSourceId,
            LeadSourceName = l.LeadSource.Name,
            Temperature = l.Temperature,
            ExpertCount = l.ExpertCount,
            DataVolume = l.DataVolume,
            CurrentSoftwareId = l.CurrentSoftwareId,
            CurrentSoftwareName = l.CurrentSoftware != null ? l.CurrentSoftware.Name : null,
            AssignedUserId = l.AssignedUserId,
            AssignedUserName = l.AssignedUser != null ? l.AssignedUser.Username : null,
            StatusId = l.StatusId,
            StatusName = l.Status.Name,
            StatusColor = l.Status.Color,
            StatusSortOrder = l.Status.SortOrder,
            StatusIsClosed = l.Status.IsClosed,
            LossReasonId = l.LossReasonId,
            LossReasonName = l.LossReason != null ? l.LossReason.Name : null,
            StatusDescription = l.StatusDescription,
            FirstContactAt = l.FirstContactAt,
            NextFollowUpAt = l.FollowUps
                .Where(f => f.Status == FollowUpStatus.Open)
                .OrderBy(f => f.ScheduledAt)
                .Select(f => (DateTime?)f.ScheduledAt)
                .FirstOrDefault(),
            IsStagnant = !l.Status.IsClosed && !l.FollowUps.Any(f => f.Status == FollowUpStatus.Open),
            FollowUpCount = l.FollowUps.Count(),
            DemoMeetingCount = l.DemoMeetings.Count()
        });

    public static IQueryable<CRMContactDto> ToDto(this IQueryable<CRMContact> query) =>
        query.Select(c => new CRMContactDto
        {
            Id = c.Id,
            CreatedAt = c.CreatedAt,
            CRMLeadId = c.CRMLeadId,
            OrganizationAgentId = c.OrganizationAgentId,
            OrganizationAgentName = c.OrganizationAgent != null ? c.OrganizationAgent.FullName : string.Empty,
            OrganizationAgentMobile = c.OrganizationAgent != null ? c.OrganizationAgent.Mobile : null,
            OrganizationAgentRoleTitle = c.OrganizationAgent != null ? c.OrganizationAgent.RoleTitle : null,
            ContactAt = c.ContactAt,
            FollowUpResultId = c.FollowUpResultId,
            FollowUpResultName = c.FollowUpResult != null ? c.FollowUpResult.Name : string.Empty,
            Notes = c.Notes,
            UserId = c.UserId,
            UserName = c.User != null ? c.User.Username : string.Empty
        });

    public static IQueryable<CRMFollowUpDto> ToDto(this IQueryable<CRMFollowUp> query) =>
        query.Select(f => new CRMFollowUpDto
        {
            Id = f.Id,
            CreatedAt = f.CreatedAt,
            CRMLeadId = f.CRMLeadId,
            CRMLeadCode = f.CRMLead.Code,
            OrganizationName = f.CRMLead.Organization.Name,
            SequenceNumber = f.SequenceNumber,
            ScheduledAt = f.ScheduledAt,
            CompletedAt = f.CompletedAt,
            FollowUpResultId = f.FollowUpResultId,
            FollowUpResultName = f.FollowUpResult != null ? f.FollowUpResult.Name : string.Empty,
            Status = f.Status,
            Notes = f.Notes,
            AssignedUserId = f.AssignedUserId,
            AssignedUserName = f.AssignedUser != null ? f.AssignedUser.Username : null
        });

    public static IQueryable<CRMDemoMeetingDto> ToDto(this IQueryable<CRMDemoMeeting> query) =>
        query.Select(d => new CRMDemoMeetingDto
        {
            Id = d.Id,
            CreatedAt = d.CreatedAt,
            CRMLeadId = d.CRMLeadId,
            CRMLeadCode = d.CRMLead.Code,
            OrganizationName = d.CRMLead.Organization.Name,
            OrganizationAgentId = d.OrganizationAgentId,
            OrganizationAgentName = d.OrganizationAgent != null ? d.OrganizationAgent.FullName : null,
            OrganizationAgentMobile = d.OrganizationAgent != null ? d.OrganizationAgent.Mobile : null,
            OrganizationAgentRoleTitle = d.OrganizationAgent != null ? d.OrganizationAgent.RoleTitle : null,
            MeetingAt = d.MeetingAt,
            PresenterUserId = d.PresenterUserId,
            PresenterUserName = d.PresenterUser != null ? d.PresenterUser.Username : null,
            Status = d.Status,
            Result = d.Result,
            Notes = d.Notes
        });

    public static IQueryable<CRMLeadAssignmentDto> ToDto(this IQueryable<CRMLeadAssignment> query) =>
        query.Select(a => new CRMLeadAssignmentDto
        {
            Id = a.Id,
            CreatedAt = a.CreatedAt,
            CRMLeadId = a.CRMLeadId,
            CRMLeadCode = a.CRMLead.Code,
            OrganizationName = a.CRMLead.Organization.Name,
            FromUserId = a.FromUserId,
            FromUserName = a.FromUser != null ? a.FromUser.Username : string.Empty,
            ToUserId = a.ToUserId,
            ToUserName = a.ToUser != null ? a.ToUser.Username : string.Empty,
            Reason = a.Reason,
            TransferOpenFollowUps = a.TransferOpenFollowUps,
            AssignedAt = a.AssignedAt
        });

    public static IQueryable<CRMStatusHistoryDto> ToDto(this IQueryable<CRMStatusHistory> query) =>
        query.Select(h => new CRMStatusHistoryDto
        {
            Id = h.Id,
            CreatedAt = h.CreatedAt,
            CRMLeadId = h.CRMLeadId,
            FromStatusId = h.FromStatusId,
            FromStatusName = h.FromStatus != null ? h.FromStatus.Name : string.Empty,
            ToStatusId = h.ToStatusId,
            ToStatusName = h.ToStatus != null ? h.ToStatus.Name : string.Empty,
            LossReasonId = h.LossReasonId,
            LossReasonName = h.LossReason != null ? h.LossReason.Name : null,
            Reason = h.Reason,
            ChangedByUserId = h.ChangedByUserId,
            ChangedByUserName = h.ChangedByUser != null ? h.ChangedByUser.Username : null,
            ChangedAt = h.ChangedAt
        });
}
