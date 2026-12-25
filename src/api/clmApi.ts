import type {
  ApprovalMatrixRule,
  AuditLogEntry,
  AppNotification,
  Contract,
  ContractTemplate,
  ContractObligation,
  Department,
  UserProfile,
  UserRole,
} from '@/types/clm';
import type {
  AssignableRole,
  HemisSyncLog,
  HrSourceConfig,
  HrStaffSummary,
  HrUnitSummary,
  LeadershipStatus,
  StaffRoleAssignment,
} from '@/types/dynamic';
import { isLocalDevHost } from '@/utils/portalEnv';

export interface BootstrapPayload {
  departments: Department[];
  users: UserProfile[];
  hrStaff: HrStaffSummary[];
  hrUnits: HrUnitSummary[];
  roleAssignments: Record<string, StaffRoleAssignment>;
  leadershipStatus: LeadershipStatus;
  hrSourceConfig: HrSourceConfig;
  templates: ContractTemplate[];
  contracts: Contract[];
  obligations: ContractObligation[];
  approvalMatrix: ApprovalMatrixRule[];
  auditLogs: AuditLogEntry[];
  notifications: AppNotification[];
  hemisSyncLogs: HemisSyncLog[];
  hemisDanhMucCount: number;
}

export interface ApiActorContext {
  role: UserRole;
  roleLocked: boolean;
  actorId: string;
}

let activeActor: ApiActorContext = {
  role: 'creator',
  roleLocked: false,
  actorId: 'cb-gv-ha',
};

export function setApiActorContext(next: ApiActorContext) {
  activeActor = next;
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  if (!isLocalDevHost()) {
    throw new Error('Chế độ Cloud Demo (không gọi Express API cục bộ).');
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(typeof window!=='undefined' && sessionStorage.getItem('clm_user_token') ? {Authorization:'Bearer '+sessionStorage.getItem('clm_user_token')} : {}),
    'x-clm-role': activeActor.role,
    'x-clm-role-locked': String(activeActor.roleLocked),
    'x-clm-actor-id': activeActor.actorId,
    ...(init?.headers as Record<string, string> | undefined),
  };

  const resp = await fetch(url, { ...init, headers });
  const contentType = resp.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('application/json')) {
    throw new Error(`Phản hồi không phải JSON (${resp.status})`);
  }

  const data = (await resp.json()) as T & { message?: string };
  if (!resp.ok) {
    throw new Error((data as { message?: string }).message || `HTTP ${resp.status}`);
  }
  return data;
}

export const clmApi = {
  login: (username:string,password:string) => apiRequest<{success:boolean;token:string;user:UserProfile;assignedRole:UserRole}>('/api/auth/login',{method:'POST',body:JSON.stringify({username,password})}),
  logout: () => apiRequest<{success:boolean}>('/api/auth/logout',{method:'POST'}),
  bootstrap: () => apiRequest<BootstrapPayload>('/api/clm/bootstrap', {headers: sessionStorage.getItem('clm_user_token') ? {} : {'x-clm-role':'','x-clm-actor-id':''}}),

  exchangeSsoToken: (ssoToken: string) =>
    apiRequest<{
      success: boolean;
      user: UserProfile;
      assignedRole: UserRole;
      roleLocked: boolean;
      authSource: 'php_lms_sso';
      token?: string;
    }>('/api/sso/exchange', {
      method: 'POST',
      body: JSON.stringify({ ssoToken }),
    }),

  launchSsoForStaff: (staffId: string) =>
    apiRequest<{
      success: boolean;
      ssoToken: string;
      assignedRole: UserRole;
      roleLocked: boolean;
    }>('/api/sso/launch-token', {
      method: 'POST',
      body: JSON.stringify({ staffId, source: 'clm-login' }),
    }),

  assignStaffRole: (
    staffId: string,
    payload: { assignedRole: AssignableRole; roleLocked: boolean; assignedBy: string; note?: string },
  ) =>
    apiRequest<{ success: boolean; assignment: StaffRoleAssignment }>(
      `/api/admin/role-assignments/${encodeURIComponent(staffId)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  updateLeadershipStatus: (payload: Partial<LeadershipStatus>) =>
    apiRequest<{ success: boolean; leadershipStatus: LeadershipStatus }>(
      '/api/admin/leadership-status',
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  updateHrConfig: (payload: Partial<HrSourceConfig>) =>
    apiRequest<{ success: boolean; hrSourceConfig: HrSourceConfig; staffCount: number; error?: string }>(
      '/api/admin/hr-config',
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  seedHrStore: () => apiRequest<{ success: boolean; message: string }>('/api/admin/hr/seed', { method: 'POST' }),

  clearHrStore: () => apiRequest<{ success: boolean; message: string }>('/api/admin/hr/clear', { method: 'DELETE' }),

  addCustomStaff: (payload: {
    fullName: string;
    positionId: string;
    degreeId: string;
    unitId: string;
    assignedRole: AssignableRole;
  }) =>
    apiRequest<{ success: boolean; staffId: string; message?: string }>('/api/admin/hr/add-staff', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  importHrData: (payload: { orgId?: string; orgName?: string; _CO_CAU_TO_CHUC?: unknown[]; _CANBO_HOSO?: unknown[] }) =>
    apiRequest<{ success: boolean; message: string }>('/api/admin/hr/import', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  syncHemisCatalogs: () =>
    apiRequest<{ success: boolean; catalogKeys: string[]; lastCatalogSyncAt?: string }>(
      '/api/admin/hr/sync-catalogs',
      { method: 'POST' },
    ),

  createTemplate: (payload: Partial<ContractTemplate>) =>
    apiRequest<{ success: boolean; template: ContractTemplate }>('/api/templates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateTemplate: (id: string, payload: ContractTemplate) =>
    apiRequest<{ success: boolean; template: ContractTemplate }>(
      `/api/templates/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(payload) },
    ),

  deleteTemplate: (id: string) =>
    apiRequest<{ success: boolean }>(`/api/templates/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateMatrixRule: (id: string, payload: Partial<ApprovalMatrixRule>) =>
    apiRequest<{ success: boolean; rule: ApprovalMatrixRule }>(
      `/api/approval-matrix/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
    ),

  createContract: (contract: Contract) =>
    apiRequest<{ success: boolean; contract: Contract }>('/api/contracts', {
      method: 'POST',
      body: JSON.stringify(contract),
    }),

  saveContract: (contract: Contract, auditEntry?: AuditLogEntry) =>
    apiRequest<{ success: boolean; contract: Contract }>(
      `/api/contracts/${encodeURIComponent(contract.id)}`,
      {
        method: 'PUT',
        body: JSON.stringify(auditEntry ? { ...contract, _auditEntry: auditEntry } : contract),
      },
    ),

  syncContractHemis: (contractId: string, mode: 'db3' | 'db16', actorName: string) =>
    apiRequest<{ success: boolean; syncLog: HemisSyncLog }>(
      `/api/contracts/${encodeURIComponent(contractId)}/sync-hemis`,
      { method: 'POST', body: JSON.stringify({ mode, actorName }) },
    ),

  addObligation: (obligation: ContractObligation) => apiRequest<{success:boolean;obligation:ContractObligation}>('/api/obligations',{method:'POST',body:JSON.stringify(obligation)}),
  completeObligation: (id: string, referenceDocNo: string, note?:string) =>
    apiRequest<{ success: boolean; obligation:ContractObligation }>(`/api/obligations/${encodeURIComponent(id)}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ referenceDocNo,note }),
    }),

  markNotificationRead: (id: string) =>
    apiRequest<{ success: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    }),

  markAllNotificationsRead: () =>
    apiRequest<{ success: boolean }>('/api/notifications/read-all', { method: 'POST' }),
};
