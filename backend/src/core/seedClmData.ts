import type { ManagedAccount, AccountEvent } from './adminAccounts';
import {
  INITIAL_APPROVAL_MATRIX,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONTRACTS,
  INITIAL_DEPARTMENTS,
  INITIAL_NOTIFICATIONS,
  INITIAL_OBLIGATIONS,
  INITIAL_TEMPLATES,
  ROLE_META,
} from './mock-data';
import type {
  AppNotification,
  ApprovalMatrixRule,
  AuditLogEntry,
  Contract,
  ContractObligation,
  ContractTemplate,
  Department,
  UserProfile,
} from './types-clm';
import type {
  HemisSyncLog,
  HrSourceConfig,
  LeadershipStatus,
  StaffRoleAssignment,
} from './types-dynamic';

export interface ClmDatabaseState {
  accounts?: Record<string, ManagedAccount>;
  accountEvents?: AccountEvent[];
  departments: Department[];
  fallbackAdminUser: UserProfile;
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
  hemisDanhMucCache: Record<string, unknown>;
}

const USER_ID_REMAP: Record<string, string> = {
  'usr-creator-1': 'cb-gv-ha',
  'usr-creator-2': 'cb-gv-lan',
  'usr-reviewer-1': 'cb-phapche-huy',
  'usr-reviewer-2': 'cb-tp-khtc',
  'usr-approver-1': 'cb-pho-ht',
  'usr-admin-1': 'cb-admin-co',
};

function remapUserId(id: string): string {
  return USER_ID_REMAP[id] ?? id;
}

export function createInitialClmState(): ClmDatabaseState {
  const now = new Date().toISOString();
  const hrBaseUrl = process.env.HR_SOURCE_URL || 'http://127.0.0.1:4001';
  const donViId = process.env.HEMIS_DON_VI_ID || '11111111-2222-4333-8444-555555550001';

  const contracts: Contract[] = INITIAL_CONTRACTS.map((c) => ({
    ...c,
    creatorId: remapUserId(c.creatorId),
    reviewerId: c.reviewerId ? remapUserId(c.reviewerId) : c.reviewerId,
    approverId: c.approverId ? remapUserId(c.approverId) : c.approverId,
    clauses: c.clauses.map((cl) => ({ ...cl })),
    partner: { ...c.partner },
    dynamicData: { ...c.dynamicData },
    exceptionRequests: c.exceptionRequests.map((ex) => ({ ...ex })),
    versions: c.versions.map((v) => ({ ...v, changes: [...v.changes] })),
    timeline: c.timeline.map((t) => ({ ...t })),
  }));

  const roleAssignments: Record<string, StaffRoleAssignment> = {
    'cb-admin-co': {
      staffId: 'cb-admin-co',
      assignedRole: 'admin',
      roleLocked: true,
      assignedBy: 'Hệ thống Quản trị CLM',
      assignedAt: now,
      note: 'Tài khoản Admin quản trị kho dữ liệu & phân bổ vai trò (không kiêm tạo/duyệt hợp đồng).',
    },
    'cb-gv-ha': {
      staffId: 'cb-gv-ha',
      assignedRole: 'creator',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Phân quyền Người tạo hồ sơ hợp đồng thuộc Khoa chuyên môn.',
    },
    'cb-tk-long': {
      staffId: 'cb-tk-long',
      assignedRole: 'creator',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Trưởng khoa phụ trách đề xuất & soạn thảo hợp đồng chuyên môn / thỉnh giảng.',
    },
    'cb-gv-lan': {
      staffId: 'cb-gv-lan',
      assignedRole: 'creator',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Giảng viên Khoa chuyên môn phụ trách lập hồ sơ thỉnh giảng.',
    },
    'cb-cv-yen': {
      staffId: 'cb-cv-yen',
      assignedRole: 'unassigned',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Chưa cấp quyền trên hệ thống CLM — Admin có thể cấp quyền tại Server Trường (localhost:8080).',
    },
    'cb-phapche-huy': {
      staffId: 'cb-phapche-huy',
      assignedRole: 'reviewer',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Thẩm định pháp chế điều khoản khóa & xử lý ngoại lệ.',
    },
    'cb-tp-khtc': {
      staffId: 'cb-tp-khtc',
      assignedRole: 'reviewer',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Thẩm định tài chính & chứng từ thanh toán.',
    },
    'cb-tp-khhtqt': {
      staffId: 'cb-tp-khhtqt',
      assignedRole: 'reviewer',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Thẩm định kỹ thuật CNTT và hợp tác chuyên môn.',
    },
    'cb-hieu-truong': {
      staffId: 'cb-hieu-truong',
      assignedRole: 'approver',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Hiệu trưởng (Mẫu ẩn danh) – Người phê duyệt cấp cao nhất.',
    },
    'cb-pho-ht': {
      staffId: 'cb-pho-ht',
      assignedRole: 'approver',
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Phó Hiệu trưởng (Mẫu ẩn danh) – Phê duyệt theo ma trận & ký thay khi Hiệu trưởng vắng mặt.',
    },
    'cb-qlht-cntt': {
      staffId: 'cb-qlht-cntt',
      assignedRole: 'manager',
      active: true,
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Người quản lý hệ thống CLM – Cấu hình mẫu hợp đồng, luồng duyệt & điều khoản chuẩn.',
      unitIds: INITIAL_DEPARTMENTS.map((d) => d.id),
      categories: [...new Set(INITIAL_TEMPLATES.map((t) => t.category))],
      extraPermissions: ['template.delete'],
    },
    'dt-congty-abc': {
      staffId: 'dt-congty-abc',
      assignedRole: 'partner',
      active: true,
      roleLocked: true,
      assignedBy: 'Quản trị viên Hệ thống (Admin Mẫu)',
      assignedAt: now,
      note: 'Tài khoản đối tác bên ngoài mẫu – Truy cập hồ sơ được mời & gửi đề nghị ngoại lệ.',
    },
  };

  const accounts: Record<string, ManagedAccount> = {
    'dt-congty-abc': {
      id: 'dt-congty-abc',
      employeeCode: 'DT-ABC-001',
      fullName: 'Công ty TNHH Giải pháp Số ABC (Đối tác Mẫu)',
      username: 'doitac.demo',
      email: 'doitac.demo@abc-tech.vn',
      phone: '0905123456',
      unitId: 'external',
      unitName: 'Đối tác bên ngoài',
      kind: 'partner',
      status: 'active',
    },
  };

  return {
    accounts,
    accountEvents: [],
    departments: INITIAL_DEPARTMENTS.map((d) => ({ ...d })),
    fallbackAdminUser: {
      id: 'cb-admin-co',
      fullName: 'TS. Quản trị viên Hệ thống (Admin Mẫu)',
      email: 'admin.demo@clm-template.edu.vn',
      employeeCode: 'UED-ADMIN-001',
      role: 'admin',
      roleLabel: ROLE_META.admin.label,
      unitId: 'unit-khoa-th',
      unitName: 'Khoa Tin học / Quản trị Hệ thống',
      title: 'Quản trị hệ thống CLM (Admin Mẫu)',
      status: 'active',
      lastLogin: now,
    },
    roleAssignments,
    leadershipStatus: {
      principalStaffId: 'cb-hieu-truong',
      principalName: 'PGS.TS. Lãnh đạo Cấp cao 01 (Hiệu trưởng – Mẫu ẩn danh)',
      principalAvailable: true,
      vicePrincipalStaffId: 'cb-pho-ht',
      vicePrincipalName: 'PGS.TS. Lãnh đạo Cấp cao 02 (Phó Hiệu trưởng – Mẫu ẩn danh)',
      vicePrincipalAvailable: true,
      updatedAt: now,
      updatedBy: 'TS. Quản trị viên Hệ thống (Admin Mẫu)',
      note: 'Trạng thái công tác bình thường: Hiệu trưởng và Phó Hiệu trưởng đều sẵn sàng phê duyệt.',
    },
    hrSourceConfig: {
      hrApiBaseUrl: hrBaseUrl,
      donViId,
      authUsername: 'clm_ued_service',
      clientId: 'password',
      sourceLabel: 'Kho dữ liệu Nhân sự & Đơn vị Độc lập (HEMIS V2.0 Store)',
      connected: true,
      isAutoGeneratedSeed: true,
    },
    templates: INITIAL_TEMPLATES.map((t) => ({
      ...t,
      fixedClauses: t.fixedClauses.map((c) => ({ ...c })),
      dynamicFields: t.dynamicFields.map((f) => ({ ...f })),
    })),
    contracts,
    obligations: INITIAL_OBLIGATIONS.map((o) => ({ ...o })),
    approvalMatrix: INITIAL_APPROVAL_MATRIX.map((m) => ({ ...m })),
    auditLogs: INITIAL_AUDIT_LOGS.map((l) => ({ ...l })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n, roles: [...n.roles] })),
    hemisSyncLogs: [],
    hemisDanhMucCache: {},
  };
}
