import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import express from 'express';
import cors from 'cors';
import { createInitialClmState, type ClmDatabaseState } from './seedClmData';
import { ROLE_META, STATUS_META } from '../src/mock/data';
import type {
  Contract,
  ContractTemplate,
  Department,
  UserProfile,
  UserRole,
} from '../src/types/clm';
import type {
  AssignableRole,
  HemisSyncLog,
  HrStaffSummary,
  HrUnitSummary,
} from '../src/types/dynamic';

const PORT = Number(process.env.CLM_API_PORT || 4000);
const FRONTEND_URL = process.env.CLM_FRONTEND_URL || 'http://localhost:5173';
const PHP_PORTAL_URL = process.env.PHP_PORTAL_URL || 'http://localhost:8080';
const DATA_DIR = path.resolve(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'clm-db.json');

interface SsoSessionRecord {
  staffId: string;
  email: string;
  assignedRole: UserRole;
  roleLocked: boolean;
  source: string;
  createdAt: number;
  expiresAt: number;
}

const SSO_TOKENS = new Map<string, SsoSessionRecord>();
let cachedHrToken: { baseUrl: string; token: string; expiresAt: number } | null = null;

function loadState(): ClmDatabaseState {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    const initial = createInitialClmState();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8')) as ClmDatabaseState;
}

function saveState(state: ClmDatabaseState) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2), 'utf-8');
}

let db: ClmDatabaseState = loadState();

function hashTag(input: string): string {
  const hex = crypto.createHash('sha256').update(input).digest('hex');
  return `sha256:${hex.slice(0, 10)}...${hex.slice(-4)}`;
}

function appendAudit(
  actorName: string,
  actorRole: string,
  action: string,
  targetType: 'Hợp đồng' | 'Mẫu hợp đồng' | 'Phân quyền' | 'Cổng đối tác' | 'Ma trận duyệt' | 'Kho dữ liệu HEMIS',
  targetCode: string,
  version: string,
  detail: string,
) {
  const normalizedTarget: 'Hợp đồng' | 'Mẫu hợp đồng' | 'Tài khoản' | 'Ma trận duyệt' | 'Cổng đối tác' =
    targetType === 'Kho dữ liệu HEMIS' || targetType === 'Phân quyền'
      ? 'Tài khoản'
      : targetType;
  const entry = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    actorName,
    actorRole,
    action,
    targetType: normalizedTarget,
    targetCode,
    version,
    ipAddress: '10.24.18.88',
    detail,
    immutableHash: hashTag(`${Date.now()}-${actorName}-${action}-${targetCode}`),
  };
  db.auditLogs.unshift(entry);
}

// ============================================================================
// HEMIS V2.0 CLIENT HELPERS (Ket noi toi External HR Store / DON_VI_KHAC)
// ============================================================================

async function obtainHemisBearerToken(forceRefresh = false): Promise<string> {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  if (
    !forceRefresh &&
    cachedHrToken &&
    cachedHrToken.baseUrl === baseUrl &&
    cachedHrToken.expiresAt > Date.now() + 10_000
  ) {
    return cachedHrToken.token;
  }

  const form = new URLSearchParams({
    grant_type: 'password',
    username: db.hrSourceConfig.authUsername || 'clm_ued_service',
    password: process.env.HR_AUTH_PASSWORD || 'Ued@Hemis2026!',
    client_id: db.hrSourceConfig.clientId || 'password',
  });

  const resp = await fetch(`${baseUrl}/connect/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: form.toString(),
  });

  if (!resp.ok) {
    throw new Error(`HEMIS /connect/token thất bại (HTTP ${resp.status})`);
  }

  const data = (await resp.json()) as { access_token: string; expires_in?: number };
  cachedHrToken = {
    baseUrl,
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in ?? 900) * 1000,
  };
  return data.access_token;
}

async function syncHemisCatalogs(): Promise<Record<string, unknown>> {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  const token = await obtainHemisBearerToken();
  const resp = await fetch(`${baseUrl}/gwdev/danhmuc/v5/ALL/getDanhMucHEMIS`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ domain: 'clm-ued' }),
  });

  if (!resp.ok) {
    throw new Error(`getDanhMucHEMIS lỗi HTTP ${resp.status}`);
  }
  const payload = (await resp.json()) as { success: boolean; data?: Record<string, unknown> };
  if (payload.data) {
    db.hemisDanhMucCache = payload.data;
    db.hrSourceConfig.lastCatalogSyncAt = new Date().toISOString();
    saveState(db);
  }
  return db.hemisDanhMucCache;
}

async function fetchExternalHrSnapshot(): Promise<{
  connected: boolean;
  isAutoGeneratedSeed: boolean;
  orgId: string;
  orgName: string;
  units: HrUnitSummary[];
  staff: HrStaffSummary[];
  error?: string;
}> {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  try {
    const [healthRes, unitsRes, staffRes] = await Promise.all([
      fetch(`${baseUrl}/api/hr/health`),
      fetch(`${baseUrl}/api/hr/units`),
      fetch(`${baseUrl}/api/hr/staff`),
    ]);

    if (!healthRes.ok || !unitsRes.ok || !staffRes.ok) {
      throw new Error(`HTTP ${healthRes.status}/${unitsRes.status}/${staffRes.status}`);
    }

    const health = (await healthRes.json()) as {
      orgId: string;
      orgName: string;
      isAutoGeneratedSeed: boolean;
    };
    const unitsData = (await unitsRes.json()) as { units: HrUnitSummary[] };
    const staffData = (await staffRes.json()) as { staff: HrStaffSummary[] };

    db.hrSourceConfig.connected = true;
    db.hrSourceConfig.isAutoGeneratedSeed = health.isAutoGeneratedSeed;
    db.hrSourceConfig.donViId = health.orgId || db.hrSourceConfig.donViId;
    db.hrSourceConfig.lastCheckedAt = new Date().toISOString();
    db.hrSourceConfig.lastError = undefined;

    // Ensure every staff record has an entry in roleAssignments (defaulting to creator for new staff, admin for cb-admin-co)
    let assignmentChanged = false;
    for (const s of staffData.staff) {
      if (!db.roleAssignments[s.Id]) {
        const inferredRole: UserRole =
          s.Id === 'cb-admin-co'
            ? 'admin'
            : s.CHUC_VU_ID === 'cv-ht' || s.CHUC_VU_ID === 'cv-pht'
              ? 'approver'
              : 'creator';
        db.roleAssignments[s.Id] = {
          staffId: s.Id,
          assignedRole: inferredRole,
          roleLocked: true,
          assignedBy: 'Tự động đồng bộ từ Kho HR',
          assignedAt: new Date().toISOString(),
          note: 'Vai trò mặc định khi nhập cán bộ mới; Admin có thể phân bổ lại.',
        };
        assignmentChanged = true;
      }
    }

    // Auto sync HEMIS catalogs once if empty
    if (Object.keys(db.hemisDanhMucCache).length === 0) {
      try {
        await syncHemisCatalogs();
      } catch {
        // Non-fatal
      }
    }

    if (assignmentChanged) saveState(db);

    return {
      connected: true,
      isAutoGeneratedSeed: health.isAutoGeneratedSeed,
      orgId: health.orgId,
      orgName: health.orgName,
      units: unitsData.units || [],
      staff: staffData.staff || [],
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Không kết nối được Kho nhân sự ngoài';
    db.hrSourceConfig.connected = false;
    db.hrSourceConfig.lastCheckedAt = new Date().toISOString();
    db.hrSourceConfig.lastError = msg;
    saveState(db);
    return {
      connected: false,
      isAutoGeneratedSeed: db.hrSourceConfig.isAutoGeneratedSeed,
      orgId: db.hrSourceConfig.donViId,
      orgName: db.hrSourceConfig.sourceLabel,
      units: [],
      staff: [],
      error: msg,
    };
  }
}

function buildUsersFromHr(hrStaff: HrStaffSummary[]): UserProfile[] {
  const mapped: UserProfile[] = hrStaff.map((s) => {
    const assign = db.roleAssignments[s.Id];
    const rawRole: AssignableRole = s.Id === 'cb-admin-co' ? 'admin' : assign?.assignedRole ?? 'creator';
    const isUnassigned = rawRole === 'unassigned';
    const role: UserRole = isUnassigned ? 'creator' : rawRole;
    return {
      id: s.Id,
      fullName: s.displayName || s.fullName,
      email: s.EMAIL,
      employeeCode: s.MA_CAN_BO,
      role,
      roleLabel: isUnassigned ? 'Chưa được Admin cấp quyền' : ROLE_META[role].label,
      unitId: s.MA_PHONG_BAN,
      unitName: s.unitName,
      title: `${s.positionLabel} (${s.degreeLabel})`,
      status: isUnassigned ? 'locked' : 'active',
      lastLogin: assign?.assignedAt || new Date().toISOString(),
    };
  });

  // Always retain Cô Admin account as system fallback even when HR store has been cleared to 0 rows
  if (!mapped.some((u) => u.id === db.fallbackAdminUser.id || u.role === 'admin')) {
    mapped.unshift({
      ...db.fallbackAdminUser,
      role: 'admin',
      roleLabel: ROLE_META.admin.label,
    });
  }

  return mapped;
}

function buildDepartmentsFromHr(hrUnits: HrUnitSummary[], hrStaff: HrStaffSummary[]): Department[] {
  if (hrUnits.length === 0) return db.departments;
  return hrUnits.map((u) => {
    const members = hrStaff.filter((s) => s.MA_PHONG_BAN === u.Id);
    const head =
      members.find((m) => ['cv-ht', 'cv-tk', 'cv-tp'].includes(m.CHUC_VU_ID)) ?? members[0];
    return {
      id: u.Id,
      code: u.MA_TO_CHUC_ID,
      name: u.TEN_TO_CHUC,
      headName: head ? head.displayName : 'Chưa cập nhật Trưởng đơn vị',
      memberCount: members.length,
      active: u.TRANG_THAI === 'HOAT_DONG',
    };
  });
}

async function pushContractToHemis(
  contract: Contract,
  mode: 'db3' | 'db16',
  actorName: string,
): Promise<HemisSyncLog> {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  const donViId = db.hrSourceConfig.donViId;
  const token = await obtainHemisBearerToken();
  const isThinhGiang =
    contract.templateId === 'tpl-02-hdtg' ||
    contract.templateId === 'tpl-01' ||
    contract.category.toLowerCase().includes('thỉnh giảng') ||
    contract.category.toLowerCase().includes('giảng dạy');
  const today = new Date().toISOString().slice(0, 10);

  if (mode === 'db3') {
    const idKey = `CLM-${contract.code.replace(/[^A-Za-z0-9_-]/g, '')}-${Date.now()}`;
    const endpoint = `${baseUrl}/gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db3/${donViId}/${idKey}`;
    const loaiHopDongId = isThinhGiang
      ? 'HD-TG'
      : contract.templateId === 'tpl-03-hdkt'
        ? 'HD-KT'
        : contract.sourceType === 'partner_template'
          ? 'HD-DT'
          : 'HD-LD';
    const record = {
      Id: contract.id,
      Created: contract.createdAt.slice(0, 10),
      Modified: today,
      CAN_BO_ID: contract.creatorId,
      SO_HOP_DONG: contract.code,
      LOAI_HOP_DONG_ID: loaiHopDongId,
      CO_QUAN_CHU_QUAN: contract.partner.name,
      NGAY_KY: contract.signedDate ? contract.signedDate.slice(0, 10) : today,
      HIEU_LUC_TU_NGAY: contract.startDate,
      HIEU_LUC_DEN_NGAY: contract.endDate,
      TINH_TRANG_HOP_DONG_ID: contract.status === 'liquidated' ? 'TTHD-02' : 'TTHD-01',
      GIA_TRI_HOP_DONG_VND: contract.valueVnd,
      TEN_HOP_DONG: contract.title,
    };
    const payload = {
      DomainConnect: 'clm-ued',
      ...(isThinhGiang
        ? { _CANBO_HOSO_HOPDONG_THINHGIANG: [record] }
        : { _CANBO_HOSO_HOPDONG: [record] }),
    };

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    const resJson = (await resp.json()) as { success?: boolean; message?: string };
    const logEntry: HemisSyncLog = {
      id: `hsync-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: 'db3',
      contractId: contract.id,
      contractCode: contract.code,
      donViId,
      idKeyOrIks: idKey,
      status: resp.ok && resJson.success !== false ? 'success' : 'error',
      message: resJson.message || `HTTP ${resp.status}`,
      endpoint,
      payloadPreview: JSON.stringify(payload).slice(0, 400),
    };
    db.hemisSyncLogs.unshift(logEntry);
    appendAudit(
      actorName,
      'Hệ thống / Cán bộ',
      'Đồng bộ hợp đồng sang Kho HEMIS (db3)',
      'Hợp đồng',
      contract.code,
      contract.version,
      `Gọi POST /connect/token -> db3/${idKey}: ${logEntry.message}`,
    );
    saveState(db);
    return logEntry;
  }

  // mode === 'db16' XML ký số theo mục II.3.4 APIKetNoiHemis_V2.0-f.pdf
  const iks = crypto.randomUUID(); // đúng 36 ký tự
  const k1 = iks.slice(0, 18);
  const k2 = iks.slice(18, 36);
  const signingTime = new Date().toISOString().slice(0, 19);
  const signatureDigest = crypto
    .createHash('sha256')
    .update(`${contract.code}|${iks}|${contract.valueVnd}`)
    .digest('base64');

  const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<root>
  <DuLieuKySo Id="data">
    <k1>${k1}</k1>
    <DON_VI_ID>${donViId}</DON_VI_ID>
    <SO_HOP_DONG>${contract.code}</SO_HOP_DONG>
    <TEN_HOP_DONG>${contract.title.replace(/[<>&]/g, '')}</TEN_HOP_DONG>
    <GIA_TRI_VND>${contract.valueVnd}</GIA_TRI_VND>
    <TRANG_THAI>${contract.status}</TRANG_THAI>
    <DOI_TAC>${contract.partner.name.replace(/[<>&]/g, '')}</DOI_TAC>
    <NGAY_HIEU_LUC>${contract.startDate}</NGAY_HIEU_LUC>
    <k2>${k2}</k2>
  </DuLieuKySo>
  <KySo>
    <Signature xmlns="http://www.w3.org/2000/09/xmldsig#">
      <SignedInfo>
        <SignatureValue>${signatureDigest}</SignatureValue>
      </SignedInfo>
      <Object>
        <SigningTime>${signingTime}</SigningTime>
        <X509SubjectName>CN=${actorName} - Co so Dao tao CLM (Mau an danh)</X509SubjectName>
      </Object>
    </Signature>
  </KySo>
</root>`;

  const ph = isThinhGiang ? 'CAN_BO_HOP_DONG_THINH_GIANG' : 'CAN_BO_HOP_DONG';
  const endpoint = `${baseUrl}/gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db16/${donViId}/${iks}/${ph}`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ xmlContent }),
  });
  const resJson = (await resp.json()) as { success?: boolean; message?: string };
  const logEntry: HemisSyncLog = {
    id: `hsync-${Date.now()}`,
    timestamp: new Date().toISOString(),
    mode: 'db16',
    contractId: contract.id,
    contractCode: contract.code,
    donViId,
    idKeyOrIks: iks,
    status: resp.ok && resJson.success !== false ? 'success' : 'error',
    message: resJson.message || `HTTP ${resp.status}`,
    endpoint,
    payloadPreview: xmlContent.slice(0, 420),
  };
  db.hemisSyncLogs.unshift(logEntry);
  appendAudit(
    actorName,
    'Hệ thống / Ký số',
    'Đồng bộ gói XML ký số HEMIS (db16)',
    'Hợp đồng',
    contract.code,
    contract.version,
    `Gọi POST /connect/token -> db16/${iks}/${ph}: ${logEntry.message}`,
  );
  saveState(db);
  return logEntry;
}

// ============================================================================
// EXPRESS APP & ROUTES
// ============================================================================

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

function requireRoleHeader(allowed: UserRole[]) {
  return (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const roleHeader = req.headers['x-clm-role'] as UserRole | undefined;
    const lockedHeader = req.headers['x-clm-role-locked'];
    if (roleHeader && !allowed.includes(roleHeader)) {
      res.status(403).json({
        success: false,
        code: 'ROLE_LOCKED_FORBIDDEN',
        message: `Vai trò "${ROLE_META[roleHeader]?.shortLabel ?? roleHeader}" ${lockedHeader === 'true' ? '(đã khóa theo phân công Admin)' : ''} không có quyền thực hiện thao tác này.`,
      });
      return;
    }
    next();
  };
}

// 1. Bootstrap full dynamic CLM state
app.get('/api/clm/bootstrap', async (_req, res) => {
  const hr = await fetchExternalHrSnapshot();
  const users = buildUsersFromHr(hr.staff);
  const departments = buildDepartmentsFromHr(hr.units, hr.staff);

  res.json({
    departments,
    users,
    hrStaff: hr.staff,
    hrUnits: hr.units,
    roleAssignments: db.roleAssignments,
    leadershipStatus: db.leadershipStatus,
    hrSourceConfig: db.hrSourceConfig,
    templates: db.templates,
    contracts: db.contracts,
    obligations: db.obligations,
    approvalMatrix: db.approvalMatrix,
    auditLogs: db.auditLogs,
    notifications: db.notifications,
    hemisSyncLogs: db.hemisSyncLogs,
    hemisDanhMucCount: Object.keys(db.hemisDanhMucCache).length,
  });
});

// 2. PHP LMS SSO Launch & Exchange
app.post('/api/sso/launch-token', async (req, res) => {
  const { staffId, email, source } = req.body ?? {};
  const hr = await fetchExternalHrSnapshot();

  const staff =
    hr.staff.find((s) => (staffId && s.Id === staffId) || (email && s.EMAIL === email)) ?? null;

  let resolvedStaffId = staff?.Id;
  let resolvedEmail = staff?.EMAIL;

  if (!resolvedStaffId && (staffId === db.fallbackAdminUser.id || email === db.fallbackAdminUser.email)) {
    resolvedStaffId = db.fallbackAdminUser.id;
    resolvedEmail = db.fallbackAdminUser.email;
  }

  if (!resolvedStaffId) {
    res.status(404).json({
      success: false,
      message: 'Không tìm thấy cán bộ trong Kho dữ liệu Nhân sự ngoài.',
    });
    return;
  }

  const assignment = db.roleAssignments[resolvedStaffId];
  const rawRole: AssignableRole =
    resolvedStaffId === 'cb-admin-co' ? 'admin' : assignment?.assignedRole ?? 'creator';
  if (rawRole === 'unassigned') {
    res.status(403).json({
      success: false,
      code: 'ROLE_UNASSIGNED',
      message: 'Cán bộ này chưa được Admin cấp quyền trên Server Trường (localhost:8080).',
    });
    return;
  }
  const assignedRole: UserRole = rawRole;
  const roleLocked = assignment?.roleLocked ?? true;

  const ssoToken = `sso_${crypto.randomBytes(20).toString('hex')}`;
  SSO_TOKENS.set(ssoToken, {
    staffId: resolvedStaffId,
    email: resolvedEmail || '',
    assignedRole,
    roleLocked,
    source: String(source || 'php-lms-portal'),
    createdAt: Date.now(),
    expiresAt: Date.now() + 10 * 60 * 1000,
  });

  res.json({
    success: true,
    ssoToken,
    staffId: resolvedStaffId,
    assignedRole,
    roleLocked,
    redirectQuery: `/?sso_token=${ssoToken}`,
  });
});

app.post('/api/sso/exchange', async (req, res) => {
  const { ssoToken } = req.body ?? {};
  const session = SSO_TOKENS.get(String(ssoToken || ''));
  if (!session || session.expiresAt < Date.now()) {
    res.status(401).json({
      success: false,
      message: 'SSO Token từ PHP LMS không hợp lệ hoặc đã hết hạn.',
    });
    return;
  }

  SSO_TOKENS.delete(String(ssoToken));
  const hr = await fetchExternalHrSnapshot();
  const users = buildUsersFromHr(hr.staff);
  const user =
    users.find((u) => u.id === session.staffId) ??
    (session.staffId === db.fallbackAdminUser.id ? db.fallbackAdminUser : users[0]);

  const rawExchangeRole = db.roleAssignments[session.staffId]?.assignedRole ?? session.assignedRole;
  const finalRole: UserRole =
    rawExchangeRole === 'unassigned' ? session.assignedRole : rawExchangeRole;

  appendAudit(
    user.fullName,
    ROLE_META[finalRole].shortLabel,
    'Đăng nhập SSO từ Cổng LMS (PHP)',
    'Phân quyền',
    user.employeeCode,
    'SSO-v2',
    `Xác thực qua PHP LMS -> gán cứng vai trò ${ROLE_META[finalRole].shortLabel} (roleLocked=${session.roleLocked}).`,
  );
  saveState(db);

  res.json({
    success: true,
    user: { ...user, role: finalRole, roleLabel: ROLE_META[finalRole].label },
    assignedRole: finalRole,
    roleLocked: session.roleLocked,
    authSource: 'php_lms_sso',
  });
});

// 3. LMS Live Feed (De PHP LMS Portal hien thi trang thai hop dong real-time)
app.get('/api/lms/contracts-feed', (_req, res) => {
  const summary = {
    total: db.contracts.length,
    pendingReview: db.contracts.filter((c) => c.status === 'pending_review').length,
    pendingApproval: db.contracts.filter((c) => c.status === 'pending_approval').length,
    waitingPartner: db.contracts.filter((c) => c.status === 'waiting_partner').length,
    approvedOrActive: db.contracts.filter((c) =>
      ['approved', 'signed', 'in_progress'].includes(c.status),
    ).length,
    leadershipStatus: db.leadershipStatus,
  };
  const recent = db.contracts.slice(0, 8).map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    unitName: c.unitName,
    creatorName: c.creatorName,
    valueVnd: c.valueVnd,
    status: c.status,
    statusLabel: STATUS_META[c.status]?.label ?? c.status,
    updatedAt: c.updatedAt,
  }));
  res.json({ summary, contracts: recent });
});

app.get('/api/hr/proxy-staff', async (_req, res) => {
  const hr = await fetchExternalHrSnapshot();
  const list = hr.staff.map((s) => {
    const assign = db.roleAssignments[s.Id];
    const role: AssignableRole = s.Id === 'cb-admin-co' ? 'admin' : assign?.assignedRole ?? 'creator';
    return {
      ...s,
      assignedRole: role,
      assignedRoleLabel: role === 'unassigned' ? 'Chưa cấp quyền' : ROLE_META[role].shortLabel,
      roleLocked: assign?.roleLocked ?? true,
      assignedAt: assign?.assignedAt,
    };
  });
  res.json({
    connected: hr.connected,
    isAutoGeneratedSeed: hr.isAutoGeneratedSeed,
    orgId: hr.orgId,
    orgName: hr.orgName,
    units: hr.units,
    leadershipStatus: db.leadershipStatus,
    staff: list,
    fallbackAdmin: {
      Id: db.fallbackAdminUser.id,
      MA_CAN_BO: db.fallbackAdminUser.employeeCode,
      displayName: db.fallbackAdminUser.fullName,
      EMAIL: db.fallbackAdminUser.email,
      unitName: db.fallbackAdminUser.unitName,
      positionLabel: 'Admin Trường',
      degreeLabel: 'Tiến sĩ',
      assignedRole: 'admin',
      assignedRoleLabel: ROLE_META.admin.shortLabel,
      roleLocked: true,
    },
  });
});

// 4. Admin Role Assignment, Leadership Absence & External HR Management
app.patch(
  '/api/admin/role-assignments/:staffId',
  requireRoleHeader(['admin']),
  (req, res) => {
    const { staffId } = req.params;
    const { assignedRole, roleLocked = true, assignedBy = 'Admin Trường (Server PHP)', note } = req.body ?? {};
    if (!['creator', 'reviewer', 'approver', 'admin', 'unassigned'].includes(assignedRole)) {
      res.status(400).json({ success: false, message: 'Vai trò phân bổ không hợp lệ.' });
      return;
    }

    const effectiveRole: AssignableRole = staffId === 'cb-admin-co' ? 'admin' : assignedRole;
    db.roleAssignments[staffId] = {
      staffId,
      assignedRole: effectiveRole,
      roleLocked: Boolean(roleLocked),
      assignedBy: String(assignedBy),
      assignedAt: new Date().toISOString(),
      note: note ? String(note) : undefined,
    };

    const roleLabel =
      effectiveRole === 'unassigned'
        ? 'Chưa cấp quyền (Thu hồi quyền CLM)'
        : ROLE_META[effectiveRole].shortLabel;

    appendAudit(
      String(assignedBy),
      'Admin Trường',
      'Phân quyền cán bộ từ Server Trường',
      'Phân quyền',
      staffId,
      'RBAC',
      `Cập nhật quyền "${roleLabel}" (khóa vai trò: ${Boolean(roleLocked)}) cho mã nhân sự ${staffId}.`,
    );
    saveState(db);
    res.json({ success: true, assignment: db.roleAssignments[staffId], roleLabel });
  },
);

app.post('/api/admin/hr/add-staff', requireRoleHeader(['admin']), async (req, res) => {
  try {
    const {
      fullName,
      employeeCode,
      email,
      unitId = 'unit-khoa-th',
      positionId = 'cv-gv',
      degreeId = 'td-ths',
      assignedRole = 'creator',
    } = req.body ?? {};

    if (!fullName || !String(fullName).trim()) {
      res.status(400).json({ success: false, message: 'Vui lòng nhập tên / định danh cán bộ.' });
      return;
    }

    const cleanName = String(fullName).trim();
    const parts = cleanName.split(/\s+/);
    const tenGoi = parts.length > 1 ? parts.slice(-1).join(' ') : cleanName;
    const hoDem = parts.length > 1 ? parts.slice(0, -1).join(' ') : 'Cán bộ';
    const newId = `cb-custom-${Date.now().toString().slice(-6)}`;
    const today = new Date().toISOString().slice(0, 10);
    const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
    const donViId = db.hrSourceConfig.donViId;
    const token = await obtainHemisBearerToken();

    const newStaffRecord = {
      Id: newId,
      Created: today,
      Modified: today,
      CCCD: `000000${Date.now().toString().slice(-6)}`,
      HO_DEM: hoDem,
      TEN_GOI: tenGoi,
      NGAY_SINH: '1988-01-01',
      DAN_TOC_ID: '01',
      GIOI_TINH_ID: 'NAM',
      QUOC_TICH_ID: 'VN',
      DON_VI_ID: donViId,
      MA_CAN_BO: String(employeeCode || `UED-CB-${Date.now().toString().slice(-4)}`).trim(),
      EMAIL: String(email || `${newId}@clm-template.edu.vn`).trim(),
      DIEN_THOAI: '0900000999',
      TRANG_THAI_CAN_BO_ID: 'ttcb-1',
      CHUC_DANH_NGHE_NGHIEP: positionId === 'cv-cv' ? 'cdgv-nv' : 'cdgv-gv',
      CHUC_DANH_GIANG_VIEN: positionId === 'cv-cv' ? 'cdgv-nv' : 'cdgv-gv',
      CHUC_VU_ID: String(positionId),
      MA_PHONG_BAN: String(unitId),
      TRINH_DO_DAO_TAO_ID: String(degreeId),
      CHUC_DANH_KHOA_HOC: degreeId === 'cdkh-pgs' ? 'cdkh-pgs' : 'cdkh-none',
      IS_VIEN_CHUC: true,
      TEN_CHUYEN_NGANH: 'Chuyên môn nghiệp vụ',
      NGAY_TUYEN_DUNG: today,
    };

    const syncResp = await fetch(
      `${baseUrl}/gwdev/dongbodulieubeta/v5/co_so_giao_duc_input/db3/${donViId}/ADD-${newId}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          DomainConnect: 'php-school-admin',
          _CANBO_HOSO: [newStaffRecord],
        }),
      },
    );

    if (!syncResp.ok) {
      throw new Error(`Kho HR trả về HTTP ${syncResp.status}`);
    }

    const validRole: AssignableRole = ['creator', 'reviewer', 'approver', 'admin', 'unassigned'].includes(
      assignedRole,
    )
      ? assignedRole
      : 'creator';

    db.roleAssignments[newId] = {
      staffId: newId,
      assignedRole: validRole,
      roleLocked: true,
      assignedBy: 'Admin Trường (Server PHP)',
      assignedAt: new Date().toISOString(),
    };

    appendAudit(
      'Admin Trường (Server PHP)',
      'Admin Trường',
      'Thêm cán bộ mới & Phân quyền',
      'Phân quyền',
      newStaffRecord.MA_CAN_BO,
      'HEMIS-db3',
      `Thêm "${cleanName}" vào Kho HR và gán quyền ${validRole === 'unassigned' ? 'Chưa cấp quyền' : ROLE_META[validRole].shortLabel}.`,
    );
    saveState(db);
    await fetchExternalHrSnapshot();
    res.status(201).json({ success: true, staffId: newId });
  } catch (err) {
    res.status(502).json({
      success: false,
      message: err instanceof Error ? err.message : 'Không thêm được cán bộ mới.',
    });
  }
});

app.patch(
  '/api/admin/leadership-status',
  requireRoleHeader(['admin']),
  (req, res) => {
    const body = req.body ?? {};
    db.leadershipStatus = {
      ...db.leadershipStatus,
      ...(typeof body.principalAvailable === 'boolean'
        ? { principalAvailable: body.principalAvailable }
        : {}),
      ...(typeof body.vicePrincipalAvailable === 'boolean'
        ? { vicePrincipalAvailable: body.vicePrincipalAvailable }
        : {}),
      ...(body.principalStaffId ? { principalStaffId: String(body.principalStaffId) } : {}),
      ...(body.principalName ? { principalName: String(body.principalName) } : {}),
      ...(body.vicePrincipalStaffId ? { vicePrincipalStaffId: String(body.vicePrincipalStaffId) } : {}),
      ...(body.vicePrincipalName ? { vicePrincipalName: String(body.vicePrincipalName) } : {}),
      note: body.note !== undefined ? String(body.note) : db.leadershipStatus.note,
      updatedAt: new Date().toISOString(),
      updatedBy: String(body.updatedBy || 'Admin Trường (Cô)'),
    };

    const statusDesc =
      !db.leadershipStatus.principalAvailable && !db.leadershipStatus.vicePrincipalAvailable
        ? 'Cả Hiệu trưởng và Phó Hiệu trưởng vắng mặt -> Hồ sơ chờ duyệt giữ nguyên trạng thái pending_approval.'
        : !db.leadershipStatus.principalAvailable
          ? 'Hiệu trưởng vắng mặt -> Tự động kích hoạt ủy quyền cho Phó Hiệu trưởng ký duyệt.'
          : 'Hiệu trưởng có mặt -> Phê duyệt theo thẩm quyền chuẩn.';

    appendAudit(
      db.leadershipStatus.updatedBy,
      'Admin Trường',
      'Cập nhật trạng thái vắng mặt Ban Giám hiệu',
      'Ma trận duyệt',
      'BGH-STATUS',
      'Rule-v2',
      statusDesc,
    );
    saveState(db);
    res.json({ success: true, leadershipStatus: db.leadershipStatus });
  },
);

app.patch('/api/admin/hr-config', requireRoleHeader(['admin']), async (req, res) => {
  const { hrApiBaseUrl, donViId, authUsername, sourceLabel } = req.body ?? {};
  if (hrApiBaseUrl) db.hrSourceConfig.hrApiBaseUrl = String(hrApiBaseUrl).trim();
  if (donViId) db.hrSourceConfig.donViId = String(donViId).trim();
  if (authUsername) db.hrSourceConfig.authUsername = String(authUsername).trim();
  if (sourceLabel) db.hrSourceConfig.sourceLabel = String(sourceLabel).trim();

  cachedHrToken = null;
  const hr = await fetchExternalHrSnapshot();
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Cập nhật liên kết Kho Nhân sự ngoài (HR_SOURCE_URL)',
    'Kho dữ liệu HEMIS',
    db.hrSourceConfig.donViId,
    'HEMIS-V2',
    `Trỏ nguồn nhân sự tới ${db.hrSourceConfig.hrApiBaseUrl} (${hr.connected ? `Kết nối thành công, ${hr.staff.length} cán bộ` : `Lỗi: ${hr.error}`}).`,
  );
  saveState(db);
  res.json({ success: hr.connected, hrSourceConfig: db.hrSourceConfig, staffCount: hr.staff.length, error: hr.error });
});

app.post('/api/admin/hr/seed', requireRoleHeader(['admin']), async (_req, res) => {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  const resp = await fetch(`${baseUrl}/api/hr/seed`, { method: 'POST' });
  const data = await resp.json();
  await fetchExternalHrSnapshot();
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Khôi phục bộ dữ liệu nhân sự tự sinh ban đầu',
    'Kho dữ liệu HEMIS',
    db.hrSourceConfig.donViId,
    'SEED',
    'Tạo lại 08 đơn vị và 10 nhân sự mẫu (GV/ThS/TS/TP/BGH) trong Kho HR độc lập.',
  );
  saveState(db);
  res.status(resp.status).json(data);
});

app.delete('/api/admin/hr/clear', requireRoleHeader(['admin']), async (_req, res) => {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  const resp = await fetch(`${baseUrl}/api/hr/clear`, { method: 'DELETE' });
  const data = await resp.json();
  db.hrSourceConfig.isAutoGeneratedSeed = false;
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Xóa trắng dữ liệu tự sinh trong Kho Nhân sự',
    'Kho dữ liệu HEMIS',
    db.hrSourceConfig.donViId,
    'CLEAR',
    'Cô đã xóa dữ liệu tự sinh để sẵn sàng nạp dữ liệu thật của Trường hoặc đơn vị khác.',
  );
  saveState(db);
  res.status(resp.status).json(data);
});

app.post('/api/admin/hr/import', requireRoleHeader(['admin']), async (req, res) => {
  const baseUrl = db.hrSourceConfig.hrApiBaseUrl.replace(/\/+$/, '');
  const resp = await fetch(`${baseUrl}/api/hr/import`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(req.body),
  });
  const data = (await resp.json()) as { success?: boolean; message?: string };
  await fetchExternalHrSnapshot();
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Nạp dữ liệu nhân sự mới vào Kho Độc lập',
    'Kho dữ liệu HEMIS',
    db.hrSourceConfig.donViId,
    'IMPORT',
    data.message || 'Nạp danh sách đơn vị & cán bộ thật vào Kho HR ngoài.',
  );
  saveState(db);
  res.status(resp.status).json(data);
});

app.post('/api/admin/hr/sync-catalogs', requireRoleHeader(['admin']), async (_req, res) => {
  try {
    const catalogs = await syncHemisCatalogs();
    res.json({
      success: true,
      catalogKeys: Object.keys(catalogs),
      lastCatalogSyncAt: db.hrSourceConfig.lastCatalogSyncAt,
    });
  } catch (err) {
    res.status(502).json({
      success: false,
      message: err instanceof Error ? err.message : 'Lỗi đồng bộ danh mục HEMIS',
    });
  }
});

// 5. Dynamic Templates CRUD
app.post('/api/templates', requireRoleHeader(['admin']), (req, res) => {
  const payload = req.body as Partial<ContractTemplate>;
  const id = payload.id || `tpl-${Date.now()}`;
  const created: ContractTemplate = {
    id,
    code: payload.code || `MAU-DYN-${db.templates.length + 1}`,
    name: payload.name || 'Mẫu hợp đồng linh động mới',
    shortName: payload.shortName || payload.name || 'Mẫu hợp đồng mới',
    category: payload.category || 'Hợp đồng chuyên môn',
    version: payload.version || 'v1.0',
    isTestMock: false,
    description: payload.description || 'Mẫu được Admin tạo linh động trong hệ thống.',
    applicableUnits: payload.applicableUnits || 'Tất cả đơn vị thuộc Trường',
    defaultThresholdLabel: payload.defaultThresholdLabel || 'Theo ma trận phê duyệt hiện hành',
    active: payload.active ?? true,
    updatedAt: new Date().toISOString().slice(0, 10),
    updatedBy: payload.updatedBy || 'Admin Trường (Cô)',
    fixedClauses: payload.fixedClauses ?? [],
    dynamicFields: payload.dynamicFields ?? [],
  };
  db.templates.push(created);
  appendAudit(
    created.updatedBy,
    'Admin Trường',
    'Tạo mới mẫu hợp đồng động',
    'Mẫu hợp đồng',
    created.code,
    created.version,
    `Thêm mẫu "${created.name}" (${created.fixedClauses.length} điều khoản, ${created.dynamicFields.length} trường động).`,
  );
  saveState(db);
  res.status(201).json({ success: true, template: created });
});

app.put('/api/templates/:id', requireRoleHeader(['admin']), (req, res) => {
  const { id } = req.params;
  const idx = db.templates.findIndex((t) => t.id === id);
  if (idx < 0) {
    res.status(404).json({ success: false, message: 'Không tìm thấy mẫu hợp đồng.' });
    return;
  }
  const updated = {
    ...db.templates[idx],
    ...req.body,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
  db.templates[idx] = updated;
  appendAudit(
    String(updated.updatedBy || 'Admin Trường (Cô)'),
    'Admin Trường',
    'Cập nhật cấu hình mẫu hợp đồng',
    'Mẫu hợp đồng',
    updated.code,
    updated.version,
    `Cập nhật cấu trúc điều khoản / trường động cho mẫu ${updated.name}.`,
  );
  saveState(db);
  res.json({ success: true, template: updated });
});

app.delete('/api/templates/:id', requireRoleHeader(['admin']), (req, res) => {
  const { id } = req.params;
  const existing = db.templates.find((t) => t.id === id);
  if (!existing) {
    res.status(404).json({ success: false, message: 'Không tìm thấy mẫu hợp đồng.' });
    return;
  }
  db.templates = db.templates.filter((t) => t.id !== id);
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Xóa mẫu hợp đồng',
    'Mẫu hợp đồng',
    existing.code,
    existing.version,
    `Đã gỡ mẫu "${existing.name}" khỏi danh mục khởi tạo.`,
  );
  saveState(db);
  res.json({ success: true });
});

// 6. Approval Matrix Update
app.patch('/api/approval-matrix/:id', requireRoleHeader(['admin']), (req, res) => {
  const { id } = req.params;
  const idx = db.approvalMatrix.findIndex((m) => m.id === id);
  if (idx < 0) {
    res.status(404).json({ success: false, message: 'Không tìm thấy quy tắc ma trận.' });
    return;
  }
  db.approvalMatrix[idx] = { ...db.approvalMatrix[idx], ...req.body };
  appendAudit(
    'Admin Trường (Cô)',
    'Admin Trường',
    'Cập nhật ma trận phê duyệt',
    'Ma trận duyệt',
    db.approvalMatrix[idx].templateCode,
    'Matrix',
    `Điều chỉnh quy tắc phân cấp: ${db.approvalMatrix[idx].approverTitle}`,
  );
  saveState(db);
  res.json({ success: true, rule: db.approvalMatrix[idx] });
});

// 7. Contracts CRUD & Workflow Actions (Enforcing Leadership Absence + Self-Approval)
app.post('/api/contracts', requireRoleHeader(['creator']), (req, res) => {
  const contract = req.body as Contract;
  if (!contract?.id || !contract?.code) {
    res.status(400).json({ success: false, message: 'Thiếu dữ liệu hợp đồng.' });
    return;
  }
  db.contracts.unshift(contract);
  appendAudit(
    contract.creatorName,
    'Người tạo',
    'Khởi tạo hồ sơ hợp đồng mới',
    'Hợp đồng',
    contract.code,
    contract.version,
    `Tạo hồ sơ "${contract.title}" trị giá ${contract.valueVnd.toLocaleString('vi-VN')} VNĐ.`,
  );
  saveState(db);
  res.status(201).json({ success: true, contract });
});

app.put('/api/contracts/:id', (req, res) => {
  const { id } = req.params;
  const idx = db.contracts.findIndex((c) => c.id === id);
  if (idx < 0) {
    res.status(404).json({ success: false, message: 'Không tìm thấy hợp đồng.' });
    return;
  }
  const incoming = req.body as Contract;

  // Server-side guard on approval / rejection
  if (
    db.contracts[idx].status === 'pending_approval' &&
    (incoming.status === 'approved' || incoming.status === 'rejected')
  ) {
    const ls = db.leadershipStatus;
    if (!ls.principalAvailable && !ls.vicePrincipalAvailable) {
      res.status(409).json({
        success: false,
        code: 'BOTH_LEADERS_ABSENT',
        message:
          'Cả Hiệu trưởng và Phó Hiệu trưởng đều đang vắng mặt. Hợp đồng bắt buộc giữ nguyên ở trạng thái Đang chờ phê duyệt.',
      });
      return;
    }
    const actorId = String(req.headers['x-clm-actor-id'] || '');
    if (!ls.principalAvailable && ls.vicePrincipalAvailable && actorId === ls.principalStaffId) {
      res.status(403).json({
        success: false,
        code: 'PRINCIPAL_ABSENT_DELEGATED',
        message: `Hiệu trưởng đang vắng mặt; thẩm quyền phê duyệt đã được chuyển sang ${ls.vicePrincipalName}.`,
      });
      return;
    }
    if (actorId && actorId === db.contracts[idx].creatorId) {
      res.status(403).json({
        success: false,
        code: 'SELF_APPROVAL_FORBIDDEN',
        message: 'Vi phạm quy tắc tách biệt nhiệm vụ: Người tạo không thể tự phê duyệt hợp đồng của mình.',
      });
      return;
    }
  }

  db.contracts[idx] = incoming;
  if (req.body._auditEntry) {
    db.auditLogs.unshift(req.body._auditEntry);
    delete (db.contracts[idx] as unknown as Record<string, unknown>)._auditEntry;
  }
  saveState(db);
  res.json({ success: true, contract: db.contracts[idx] });
});

app.post('/api/contracts/:id/sync-hemis', async (req, res) => {
  const { id } = req.params;
  const contract = db.contracts.find((c) => c.id === id);
  if (!contract) {
    res.status(404).json({ success: false, message: 'Không tìm thấy hợp đồng.' });
    return;
  }
  const mode = req.body?.mode === 'db16' ? 'db16' : 'db3';
  const actorName = String(req.body?.actorName || 'Hệ thống CLM-UED');
  try {
    const syncLog = await pushContractToHemis(contract, mode, actorName);
    res.status(syncLog.status === 'success' ? 200 : 502).json({
      success: syncLog.status === 'success',
      syncLog,
    });
  } catch (err) {
    res.status(502).json({
      success: false,
      message: err instanceof Error ? err.message : 'Lỗi đồng bộ HEMIS',
    });
  }
});

// 8. Obligations & Notifications
app.patch('/api/obligations/:id/complete', (req, res) => {
  const { id } = req.params;
  const idx = db.obligations.findIndex((o) => o.id === id);
  if (idx < 0) {
    res.status(404).json({ success: false, message: 'Không tìm thấy mốc nghĩa vụ.' });
    return;
  }
  db.obligations[idx] = {
    ...db.obligations[idx],
    status: 'completed',
    referenceDocNo: String(req.body?.referenceDocNo || ''),
    completedAt: new Date().toISOString().slice(0, 10),
  };
  saveState(db);
  res.json({ success: true, obligation: db.obligations[idx] });
});

app.post('/api/notifications/read-all', (_req, res) => {
  db.notifications = db.notifications.map((n) => ({ ...n, read: true }));
  saveState(db);
  res.json({ success: true });
});

app.patch('/api/notifications/:id/read', (req, res) => {
  db.notifications = db.notifications.map((n) =>
    n.id === req.params.id ? { ...n, read: true } : n,
  );
  saveState(db);
  res.json({ success: true });
});

// 9. Redirect legacy /php-lms path to Standalone PHP School Server (localhost:8080)
app.get('/php-lms', (_req, res) => {
  res.redirect(PHP_PORTAL_URL);
});

app.listen(PORT, () => {
  console.log(`[CLM-UED Core API] Running at http://127.0.0.1:${PORT}`);
  console.log(`[CLM-UED] External HR Source: ${db.hrSourceConfig.hrApiBaseUrl} | PHP School Server: ${PHP_PORTAL_URL}`);
});
