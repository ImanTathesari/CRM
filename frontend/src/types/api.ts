// Phase 1 API Types matching .NET DTOs

export interface BaseDto {
  id: string;
}

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

// Province
export interface ProvinceDto extends BaseDto {
  name: string;
  code: string;
}
export interface CreateProvinceRequest {
  name: string;
  code: string;
}
export interface UpdateProvinceRequest extends BaseDto {
  name: string;
  code: string;
}

// Department
export interface DepartmentDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateDepartmentRequest {
  name: string;
  description?: string;
}
export interface UpdateDepartmentRequest extends BaseDto {
  name: string;
  description?: string;
}

// Permission
export interface PermissionDto extends BaseDto {
  name: string;
  code: string;
  description?: string;
}
export interface CreatePermissionRequest {
  name: string;
  code: string;
  description?: string;
}
export interface UpdatePermissionRequest extends BaseDto {
  name: string;
  code: string;
  description?: string;
}

// OrganizationType
export interface OrganizationTypeDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateOrganizationTypeRequest {
  name: string;
  description?: string;
}
export interface UpdateOrganizationTypeRequest extends BaseDto {
  name: string;
  description?: string;
}

// CurrentSoftware
export interface CurrentSoftwareDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateCurrentSoftwareRequest {
  name: string;
  description?: string;
}
export interface UpdateCurrentSoftwareRequest extends BaseDto {
  name: string;
  description?: string;
}

// LeadSource
export interface LeadSourceDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateLeadSourceRequest {
  name: string;
  description?: string;
}
export interface UpdateLeadSourceRequest extends BaseDto {
  name: string;
  description?: string;
}

// FollowUpResult
export interface FollowUpResultDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateFollowUpResultRequest {
  name: string;
  description?: string;
}
export interface UpdateFollowUpResultRequest extends BaseDto {
  name: string;
  description?: string;
}

// LossReason
export interface LossReasonDto extends BaseDto {
  name: string;
  description?: string;
}
export interface CreateLossReasonRequest {
  name: string;
  description?: string;
}
export interface UpdateLossReasonRequest extends BaseDto {
  name: string;
  description?: string;
}

// CRMStatus
export interface CRMStatusDto extends BaseDto {
  name: string;
  description?: string;
  color: string;
  sortOrder: number;
}
export interface CreateCRMStatusRequest {
  name: string;
  description?: string;
  color: string;
  sortOrder: number;
}
export interface UpdateCRMStatusRequest extends BaseDto {
  name: string;
  description?: string;
  color: string;
  sortOrder: number;
}

// Organization
export interface OrganizationDto extends BaseDto {
  name: string;
  organizationTypeId: string;
  organizationTypeName: string;
  website?: string;
  provinceId: string;
  provinceName: string;
  address?: string;
  phone?: string;
}
export interface CreateOrganizationRequest {
  name: string;
  organizationTypeId: string;
  website?: string;
  provinceId: string;
  address?: string;
  phone?: string;
}
export interface UpdateOrganizationRequest extends BaseDto {
  name: string;
  organizationTypeId: string;
  website?: string;
  provinceId: string;
  address?: string;
  phone?: string;
}

// OrganizationAgent
export interface OrganizationAgentDto extends BaseDto {
  organizationId: string;
  organizationName: string;
  fullName: string;
  roleTitle?: string;
  mobile?: string;
  email?: string;
  isPrimary: boolean;
}
export interface CreateOrganizationAgentRequest {
  organizationId: string;
  fullName: string;
  roleTitle?: string;
  mobile?: string;
  email?: string;
  isPrimary: boolean;
}
export interface UpdateOrganizationAgentRequest extends BaseDto {
  organizationId: string;
  fullName: string;
  roleTitle?: string;
  mobile?: string;
  email?: string;
  isPrimary: boolean;
}

// User
export interface UserDto {
  id: string;
  username: string;
  email: string;
  role: string;
  departmentId?: string;
  isActive: boolean;
}
export interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  role: string;
  departmentId?: string;
  isActive: boolean;
}
export interface UpdateUserRequest extends BaseDto {
  username: string;
  email: string;
  password?: string;
  role: string;
  departmentId?: string;
  isActive: boolean;
}

// CRM Lead
export type LeadTemperature = 'Cold' | 'Warm' | 'Hot';

export interface CRMLeadDto extends BaseDto {
  code: string;
  organizationId: string;
  organizationName: string;
  organizationTypeName: string;
  organizationTypeId: string;
  provinceId: string;
  provinceName: string;
  organizationPhone?: string;
  organizationAddress?: string;
  organizationWebsite?: string;
  agentId?: string;
  agentFullName?: string;
  agentMobile?: string;
  agentRoleTitle?: string;
  agentEmail?: string;
  leadSourceId: string;
  leadSourceName: string;
  temperature: LeadTemperature;
  expertCount: number;
  dataVolume?: string;
  currentSoftwareId?: string;
  currentSoftwareName?: string;
  assignedUserId?: string;
  assignedUserName?: string;
  statusId: string;
  statusName: string;
  statusColor: string;
  statusSortOrder: number;
  statusIsClosed: boolean;
  lossReasonId?: string;
  lossReasonName?: string;
  statusDescription?: string;
  firstContactAt?: string;
  nextFollowUpAt?: string;
  isStagnant: boolean;
  followUpCount: number;
  demoMeetingCount: number;
}
export interface CreateCRMLeadRequest {
  code?: string;
  organizationId: string;
  agentId?: string;
  leadSourceId: string;
  temperature: LeadTemperature;
  expertCount: number;
  dataVolume?: string;
  currentSoftwareId?: string;
  assignedUserId?: string;
  statusId?: string;
  lossReasonId?: string;
  statusDescription?: string;
}
export interface UpdateCRMLeadRequest extends BaseDto {
  code?: string;
  organizationId: string;
  agentId?: string;
  leadSourceId: string;
  temperature: LeadTemperature;
  expertCount: number;
  dataVolume?: string;
  currentSoftwareId?: string;
  assignedUserId?: string;
  statusId: string;
  lossReasonId?: string;
  statusDescription?: string;
}

export interface ChangeLeadStatusRequest {
  statusId: string;
  lossReasonId?: string;
  statusDescription?: string;
}

export type CRMLeadTimelineEventType =
  | 'created'
  | 'contact'
  | 'followUp'
  | 'demoMeeting'
  | 'assignment'
  | 'statusChange'
  | string;

export interface CRMLeadTimelineItemDto {
  type: CRMLeadTimelineEventType;
  entityId?: string;
  timestamp: string;
  title: string;
  description?: string;
  actorName?: string;
  status?: string;
}

export interface CRMLead360Dto {
  lead: CRMLeadDto;
  contacts: CRMContactDto[];
  followUps: CRMFollowUpDto[];
  demoMeetings: CRMDemoMeetingDto[];
  assignments: CRMLeadAssignmentDto[];
  statusHistory: CRMStatusHistoryDto[];
  timeline: CRMLeadTimelineItemDto[];
}

// CRM Contact
export interface CRMContactDto extends BaseDto {
  crmLeadId: string;
  organizationAgentId: string;
  organizationAgentName: string;
  organizationAgentMobile?: string;
  organizationAgentRoleTitle?: string;
  contactAt: string;
  followUpResultId: string;
  followUpResultName: string;
  notes?: string;
  userId: string;
  userName: string;
}
export interface CreateCRMContactRequest {
  crmLeadId: string;
  organizationAgentId: string;
  contactAt: string;
  followUpResultId: string;
  notes?: string;
}
export interface UpdateCRMContactRequest extends BaseDto {
  crmLeadId: string;
  organizationAgentId: string;
  contactAt: string;
  followUpResultId: string;
  notes?: string;
}

// CRM FollowUp
export type FollowUpStatus = 'Open' | 'Completed' | 'Cancelled';

export interface CRMFollowUpDto extends BaseDto {
  crmLeadId: string;
  crmLeadCode: string;
  organizationName: string;
  sequenceNumber: number;
  scheduledAt: string;
  completedAt?: string;
  followUpResultId: string;
  followUpResultName: string;
  status: FollowUpStatus;
  notes?: string;
  assignedUserId?: string;
  assignedUserName?: string;
}
export interface CreateCRMFollowUpRequest {
  crmLeadId: string;
  scheduledAt: string;
  notes?: string;
  assignedUserId?: string;
}
export interface CompleteCRMFollowUpRequest {
  completedAt: string;
  followUpResultId: string;
  notes?: string;
  scheduleNext: boolean;
  nextScheduledAt?: string;
  nextNotes?: string;
}
export interface RescheduleCRMFollowUpRequest {
  scheduledAt: string;
}
export interface CreateCRMFollowUpResponse {
  id: string;
  sequenceNumber: number;
}
export interface UpdateCRMFollowUpRequest extends BaseDto {
  crmLeadId: string;
  scheduledAt: string;
  completedAt?: string;
  followUpResultId: string;
  status: FollowUpStatus;
  notes?: string;
  assignedUserId?: string;
}

export interface CRMWorktableResponse {
  todayCount: number;
  overdueCount: number;
  futureCount: number;
  completedCount: number;
  items: Array<CRMFollowUpDto & { overdueDays?: number }>;
  totalCount: number;
  page: number;
  pageSize: number;
}

// CRM DemoMeeting
export type DemoMeetingStatus = 'Scheduled' | 'Completed' | 'NoShow' | 'Cancelled';
export type DemoMeetingResultStatus = 'Completed' | 'NoShow' | 'Cancelled';

export interface CRMDemoMeetingDto extends BaseDto {
  crmLeadId: string;
  crmLeadCode: string;
  organizationName: string;
  organizationAgentId?: string;
  organizationAgentName?: string;
  organizationAgentMobile?: string;
  organizationAgentRoleTitle?: string;
  meetingAt: string;
  presenterUserId?: string;
  presenterUserName?: string;
  status: DemoMeetingStatus;
  result?: string;
  notes?: string;
}
export interface CreateCRMDemoMeetingRequest {
  crmLeadId: string;
  organizationAgentId?: string;
  meetingAt: string;
  presenterUserId?: string;
  status: DemoMeetingStatus;
  result?: string;
  notes?: string;
}
export interface UpdateCRMDemoMeetingRequest extends BaseDto {
  crmLeadId: string;
  organizationAgentId?: string;
  meetingAt: string;
  presenterUserId?: string;
  status: DemoMeetingStatus;
  result?: string;
  notes?: string;
}
export interface RecordCRMDemoMeetingResultRequest {
  status: DemoMeetingResultStatus;
  result?: string;
  notes?: string;
}
export interface RescheduleCRMDemoMeetingRequest {
  meetingAt: string;
}
export interface CancelCRMDemoMeetingRequest {
  reason?: string;
  notes?: string;
}

// CRM LeadAssignment
export interface CRMLeadAssignmentDto extends BaseDto {
  crmLeadId: string;
  crmLeadCode: string;
  organizationName: string;
  fromUserId: string;
  fromUserName: string;
  toUserId: string;
  toUserName: string;
  reason?: string;
  transferOpenFollowUps: boolean;
  assignedAt: string;
}
export interface CreateCRMLeadAssignmentRequest {
  crmLeadId: string;
  fromUserId?: string;
  toUserId: string;
  reason?: string;
  transferOpenFollowUps: boolean;
}

// CRM StatusHistory
export interface CRMStatusHistoryDto extends BaseDto {
  crmLeadId: string;
  fromStatusId: string;
  fromStatusName: string;
  toStatusId: string;
  toStatusName: string;
  lossReasonId?: string;
  lossReasonName?: string;
  reason?: string;
  changedByUserId?: string;
  changedByUserName?: string;
  changedAt: string;
}

// ---------- Reports (Phase 5) ----------
export interface ReportQueryRequest {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDir?: 'asc' | 'desc';
}

// 1. Comprehensive marketing report (20 columns, one row per lead)
export interface MarketingReportRowDto {
  createdByUserName: string;
  organizationName: string;
  organizationTypeName: string;
  website?: string;
  provinceName: string;
  address?: string;
  phone?: string;
  agentFullName: string;
  expertCount: number;
  dataVolume?: string;
  currentSoftwareName: string;
  assignedUserName: string;
  firstContactAt?: string;
  firstFollowUpAt?: string;
  firstFollowUpResult: string;
  secondFollowUpAt?: string;
  secondFollowUpResult: string;
  statusName: string;
  demoMeetingAt?: string;
  statusDescription?: string;
}
export interface MarketingReportQueryRequest extends ReportQueryRequest {
  organizationName?: string;
  organizationTypeId?: string;
  provinceId?: string;
  createdByUserId?: string;
  assignedUserId?: string;
  currentSoftwareId?: string;
  statusId?: string;
  leadSourceId?: string;
  firstContactAtFrom?: string;
  firstContactAtTo?: string;
  followUpAtFrom?: string;
  followUpAtTo?: string;
  demoMeetingAtFrom?: string;
  demoMeetingAtTo?: string;
}

// 2. Calls and follow-ups report
export interface CallFollowUpRowDto {
  customerName: string;
  organizationTypeName: string;
  activityType: string;
  responsibleEmployee: string;
  scheduledAt?: string;
  completedAt?: string;
  result: string;
  completionStatus: string;
  description?: string;
  activityAt: string;
}
export interface CallFollowUpReportQueryRequest extends ReportQueryRequest {
  customerName?: string;
  userId?: string;
  activityType?: string; // 'تماس' | 'پیگیری' | 'همه'
  followUpResultId?: string;
  activityAtFrom?: string;
  activityAtTo?: string;
}

// 3. Employee performance report
export interface EmployeePerformanceRowDto {
  employeeName: string;
  departmentName?: string;
  customersUnderResponsibility: number;
  callsCompleted: number;
  followUpsCompleted: number;
  followUpsOpen: number;
  followUpsOverdue: number;
  demoMeetings: number;
  successfulCustomers: number;
  unsuccessfulCustomers: number;
  conversionRate: number;
}
export interface EmployeePerformanceQueryRequest extends ReportQueryRequest {
  employeeName?: string;
  departmentId?: string;
}

// 4. Customer status and loss reasons report
export interface CustomerStatusRowDto {
  customerName: string;
  organizationTypeName: string;
  provinceName: string;
  leadSourceName: string;
  specialist: string;
  currentStatus: string;
  failureReason?: string;
  lastStatusChangeAt?: string;
  description?: string;
}
export interface CustomerStatusReportQueryRequest extends ReportQueryRequest {
  customerName?: string;
  organizationTypeId?: string;
  provinceId?: string;
  leadSourceId?: string;
  specialistId?: string;
  statusId?: string;
  lossReasonId?: string;
  lastStatusChangeAtFrom?: string;
  lastStatusChangeAtTo?: string;
}

// 5. Demo meetings report
export interface DemoMeetingRowDto {
  customerName: string;
  representative: string;
  meetingAt: string;
  presenter: string;
  meetingStatus: string;
  meetingResult: string;
  description?: string;
}
export interface DemoMeetingReportQueryRequest extends ReportQueryRequest {
  customerName?: string;
  representative?: string;
  presenterUserId?: string;
  status?: string; // Scheduled | Completed | NoShow | Cancelled
  result?: string;
  meetingAtFrom?: string;
  meetingAtTo?: string;
}

// ---------- Dashboard (Phase 6) ----------
export interface DashboardQueryRequest {
  from?: string;
  to?: string;
  assignedUserId?: string;
  departmentId?: string;
  organizationTypeId?: string;
  provinceId?: string;
}

export interface DashboardStatsDto {
  totalActiveCustomers: number;
  newCustomersInRange: number;
  todaysFollowUps: number;
  overdueFollowUps: number;
  demoMeetingsInRange: number;
  conversionRate: number;
}

export interface StatusDistributionDto {
  statusName: string;
  color: string;
  count: number;
}

export interface ActivityTrendDto {
  date: string;
  newCustomers: number;
  calls: number;
  followUps: number;
}

export interface AgentPerformanceDto {
  userId: string;
  userName: string;
  departmentName?: string;
  leadsCount: number;
  successfulCount: number;
  conversionRate: number;
}

export interface DistributionItemDto {
  name: string;
  count: number;
}

export interface DashboardDto {
  stats: DashboardStatsDto;
  statusDistribution: StatusDistributionDto[];
  activityTrend: ActivityTrendDto[];
  agentPerformance: AgentPerformanceDto[];
  lossReasonDistribution: DistributionItemDto[];
  provinceDistribution: DistributionItemDto[];
}
