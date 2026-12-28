import api from '@/lib/api';
import type {
  ProvinceDto, CreateProvinceRequest, UpdateProvinceRequest,
  DepartmentDto, CreateDepartmentRequest, UpdateDepartmentRequest,
  PermissionDto, CreatePermissionRequest, UpdatePermissionRequest,
  OrganizationTypeDto, CreateOrganizationTypeRequest, UpdateOrganizationTypeRequest,
  CurrentSoftwareDto, CreateCurrentSoftwareRequest, UpdateCurrentSoftwareRequest,
  LeadSourceDto, CreateLeadSourceRequest, UpdateLeadSourceRequest,
  FollowUpResultDto, CreateFollowUpResultRequest, UpdateFollowUpResultRequest,
  LossReasonDto, CreateLossReasonRequest, UpdateLossReasonRequest,
  CRMStatusDto, CreateCRMStatusRequest, UpdateCRMStatusRequest,
  OrganizationDto, CreateOrganizationRequest, UpdateOrganizationRequest,
  OrganizationAgentDto, CreateOrganizationAgentRequest, UpdateOrganizationAgentRequest,
  UserDto, CreateUserRequest, UpdateUserRequest,
  CRMLeadDto, CreateCRMLeadRequest, UpdateCRMLeadRequest, ChangeLeadStatusRequest, CRMLead360Dto,
  CRMContactDto, CreateCRMContactRequest, UpdateCRMContactRequest,
  CRMFollowUpDto, CreateCRMFollowUpRequest, CreateCRMFollowUpResponse, CompleteCRMFollowUpRequest, RescheduleCRMFollowUpRequest, UpdateCRMFollowUpRequest, CRMWorktableResponse,
  CRMDemoMeetingDto, CreateCRMDemoMeetingRequest, UpdateCRMDemoMeetingRequest, RecordCRMDemoMeetingResultRequest, RescheduleCRMDemoMeetingRequest, CancelCRMDemoMeetingRequest, DemoMeetingStatus,
  CRMLeadAssignmentDto, CreateCRMLeadAssignmentRequest,
  CRMStatusHistoryDto,
} from '@/types/api';

// Generic CRUD helper
function crud<T, TCreate, TUpdate>(basePath: string) {
  return {
    list: () => api.get<T[]>(`/${basePath}`),
    get: (id: string) => api.get<T>(`/${basePath}/${id}`),
    create: (data: TCreate) => api.post<T>(`/${basePath}`, data),
    update: (id: string, data: TUpdate) => api.put<T>(`/${basePath}/${id}`, data),
    delete: (id: string) => api.delete<void>(`/${basePath}/${id}`),
  };
}

// Base Data APIs
export const provinceApi = crud<ProvinceDto, CreateProvinceRequest, UpdateProvinceRequest>('base-data/provinces');
export const departmentApi = crud<DepartmentDto, CreateDepartmentRequest, UpdateDepartmentRequest>('base-data/departments');
export const permissionApi = crud<PermissionDto, CreatePermissionRequest, UpdatePermissionRequest>('base-data/permissions');
export const organizationTypeApi = crud<OrganizationTypeDto, CreateOrganizationTypeRequest, UpdateOrganizationTypeRequest>('base-data/organization-types');
export const currentSoftwareApi = crud<CurrentSoftwareDto, CreateCurrentSoftwareRequest, UpdateCurrentSoftwareRequest>('base-data/current-softwares');
export const leadSourceApi = crud<LeadSourceDto, CreateLeadSourceRequest, UpdateLeadSourceRequest>('base-data/lead-sources');
export const followUpResultApi = crud<FollowUpResultDto, CreateFollowUpResultRequest, UpdateFollowUpResultRequest>('base-data/follow-up-results');
export const lossReasonApi = crud<LossReasonDto, CreateLossReasonRequest, UpdateLossReasonRequest>('base-data/loss-reasons');
export const crmStatusApi = crud<CRMStatusDto, CreateCRMStatusRequest, UpdateCRMStatusRequest>('base-data/crm-statuses');

// Organizations APIs
export const organizationApi = crud<OrganizationDto, CreateOrganizationRequest, UpdateOrganizationRequest>('organizations');
export const organizationAgentApi = crud<OrganizationAgentDto, CreateOrganizationAgentRequest, UpdateOrganizationAgentRequest>('organization-agents');

// Users API
export const userApi = {
  list: () => api.get<UserDto[]>('/users'),
  get: (id: string) => api.get<UserDto>(`/users/${id}`),
  create: (data: CreateUserRequest) => api.post<UserDto>('/users', data),
  update: (id: string, data: UpdateUserRequest) => api.put<UserDto>(`/users/${id}`, data),
};

// CRM Leads API
export const crmLeadApi = {
  list: () => api.get<CRMLeadDto[]>('/crm-leads'),
  get: (id: string) => api.get<CRMLeadDto>(`/crm-leads/${id}`),
  get360: (id: string) => api.get<CRMLead360Dto>(`/crm-leads/${id}/360`),
  create: (data: CreateCRMLeadRequest) => api.post<CRMLeadDto>('/crm-leads', data),
  update: (id: string, data: UpdateCRMLeadRequest) => api.put<CRMLeadDto>(`/crm-leads/${id}`, data),
  changeStatus: (id: string, data: ChangeLeadStatusRequest) =>
    api.post<CRMLeadDto>(`/crm-leads/${id}/change-status`, data),
};

// CRM Contacts API
export const crmContactApi = {
  list: (leadId?: string) => api.get<CRMContactDto[]>(leadId ? `/crm-contacts?leadId=${leadId}` : '/crm-contacts'),
  get: (id: string) => api.get<CRMContactDto>(`/crm-contacts/${id}`),
  create: (data: CreateCRMContactRequest) => api.post<CRMContactDto>('/crm-contacts', data),
  update: (id: string, data: UpdateCRMContactRequest) => api.put<CRMContactDto>(`/crm-contacts/${id}`, data),
  delete: (id: string) => api.delete<void>(`/crm-contacts/${id}`),
};

// CRM FollowUps API
export const crmFollowUpApi = {
  list: (params?: { leadId?: string; assignedUserId?: string; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.leadId) searchParams.append('leadId', params.leadId);
    if (params?.assignedUserId) searchParams.append('assignedUserId', params.assignedUserId);
    if (params?.status) searchParams.append('status', params.status);
    const qs = searchParams.toString();
    return api.get<CRMFollowUpDto[]>(qs ? `/crm-follow-ups?${qs}` : '/crm-follow-ups');
  },
  worktable: (params?: { tab?: string; assignedUserId?: string; departmentId?: string; search?: string; page?: number; pageSize?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.tab) searchParams.append('tab', params.tab);
    if (params?.assignedUserId) searchParams.append('assignedUserId', params.assignedUserId);
    if (params?.departmentId) searchParams.append('departmentId', params.departmentId);
    if (params?.search) searchParams.append('search', params.search);
    if (params?.page) searchParams.append('page', params.page.toString());
    if (params?.pageSize) searchParams.append('pageSize', params.pageSize.toString());
    const qs = searchParams.toString();
    return api.get<CRMWorktableResponse>(qs ? `/crm-follow-ups/worktable?${qs}` : '/crm-follow-ups/worktable');
  },
  get: (id: string) => api.get<CRMFollowUpDto>(`/crm-follow-ups/${id}`),
  create: (data: CreateCRMFollowUpRequest) => api.post<CreateCRMFollowUpResponse>('/crm-follow-ups', data),
  complete: (id: string, data: CompleteCRMFollowUpRequest) => api.post<void>(`/crm-follow-ups/${id}/complete`, data),
  reschedule: (id: string, data: RescheduleCRMFollowUpRequest) => api.put<void>(`/crm-follow-ups/${id}/reschedule`, data),
  update: (id: string, data: UpdateCRMFollowUpRequest) => api.put<CRMFollowUpDto>(`/crm-follow-ups/${id}`, data),
  delete: (id: string) => api.delete<void>(`/crm-follow-ups/${id}`),
};

// CRM DemoMeetings API
export const crmDemoMeetingApi = {
  list: (params?: {
    leadId?: string;
    presenterUserId?: string;
    organizationAgentId?: string;
    status?: DemoMeetingStatus;
    from?: string;
    to?: string;
    search?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.leadId) searchParams.append('leadId', params.leadId);
    if (params?.presenterUserId) searchParams.append('presenterUserId', params.presenterUserId);
    if (params?.organizationAgentId) searchParams.append('organizationAgentId', params.organizationAgentId);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.from) searchParams.append('from', params.from);
    if (params?.to) searchParams.append('to', params.to);
    if (params?.search) searchParams.append('search', params.search);
    const qs = searchParams.toString();
    return api.get<CRMDemoMeetingDto[]>(qs ? `/crm-demo-meetings?${qs}` : '/crm-demo-meetings');
  },
  calendar: (
    from: string,
    to: string,
    filters?: {
      presenterUserId?: string;
      leadId?: string;
      status?: DemoMeetingStatus;
    },
  ) => {
    const searchParams = new URLSearchParams();
    searchParams.append('from', from);
    searchParams.append('to', to);
    if (filters?.presenterUserId) searchParams.append('presenterUserId', filters.presenterUserId);
    if (filters?.leadId) searchParams.append('leadId', filters.leadId);
    if (filters?.status) searchParams.append('status', filters.status);
    return api.get<CRMDemoMeetingDto[]>(`/crm-demo-meetings/calendar?${searchParams.toString()}`);
  },
  getById: (id: string) => api.get<CRMDemoMeetingDto>(`/crm-demo-meetings/${id}`),
  create: (data: CreateCRMDemoMeetingRequest) => api.post<CRMDemoMeetingDto>('/crm-demo-meetings', data),
  update: (id: string, data: UpdateCRMDemoMeetingRequest) => api.put<CRMDemoMeetingDto>(`/crm-demo-meetings/${id}`, data),
  recordResult: (id: string, data: RecordCRMDemoMeetingResultRequest) =>
    api.post<CRMDemoMeetingDto>(`/crm-demo-meetings/${id}/result`, data),
  reschedule: (id: string, data: RescheduleCRMDemoMeetingRequest) =>
    api.put<CRMDemoMeetingDto>(`/crm-demo-meetings/${id}/reschedule`, data),
  cancel: (id: string, data?: CancelCRMDemoMeetingRequest) =>
    api.post<CRMDemoMeetingDto>(`/crm-demo-meetings/${id}/cancel`, data ?? {}),
};

// CRM LeadAssignments API
export const crmLeadAssignmentApi = {
  list: (params?: { leadId?: string; fromUserId?: string; toUserId?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.leadId) searchParams.append('leadId', params.leadId);
    if (params?.fromUserId) searchParams.append('fromUserId', params.fromUserId);
    if (params?.toUserId) searchParams.append('toUserId', params.toUserId);
    const qs = searchParams.toString();
    return api.get<CRMLeadAssignmentDto[]>(qs ? `/crm-lead-assignments?${qs}` : '/crm-lead-assignments');
  },
  getById: (id: string) => api.get<CRMLeadAssignmentDto>(`/crm-lead-assignments/${id}`),
  create: (data: CreateCRMLeadAssignmentRequest) => api.post<CRMLeadAssignmentDto>('/crm-lead-assignments', data),
};

// CRM StatusHistory API
export const crmStatusHistoryApi = {
  list: (leadId?: string) => api.get<CRMStatusHistoryDto[]>(leadId ? `/crm-status-history?leadId=${leadId}` : '/crm-status-history'),
  get: (id: string) => api.get<CRMStatusHistoryDto>(`/crm-status-history/${id}`),
};
