import crypto from 'node:crypto';
import type { Express, Request, Response, NextFunction } from 'express';
import type { UserProfile, UserRole, Department } from './types-clm';
import type { AssignableRole, StaffRoleAssignment } from './types-dynamic';
import { ROLE_PERMISSIONS, effectivePermissionIds } from './permissions';
import type { ClmDatabaseState } from './seedClmData';

export const ROOT_ID = 'cb-admin-co';
export const GRANT_ROLES: AssignableRole[] = ['unassigned', 'creator', 'reviewer', 'approver', 'manager', 'partner'];

export interface ManagedAccount {
  id: string;
  employeeCode: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  unitId: string;
  unitName: string;
  kind: 'internal' | 'partner';
  status: 'active' | 'locked' | 'deleted';
  passwordHash?: string;
}

export interface AccountEvent {
  id: string;
  timestamp: string;
  actor: string;
  account: string;
  action: string;
  before: string;
  after: string;
  reason: string;
}

const sessions = new Map<string, { id: string; admin: boolean; expires: number; trustedSso?: boolean }>();
const attempts = new Map<string, { count: number; until: number }>();
const norm = (s: unknown) => String(s ?? '').trim();
const fail = (res: Response, status: number, message: string) => res.status(status).json({ success: false, message });
const publicAccount = ({ passwordHash, ...a }: ManagedAccount) => ({ ...a, hasPassword: Boolean(passwordHash) });

const effectiveAdminUsername = () => process.env.CLM_ADMIN_USERNAME || 'admin';
const effectiveAdminPassword = () =>
  process.env.CLM_ADMIN_PASSWORD || (process.env.NODE_ENV === 'production' ? '' : 'UED@Admin2026');
const effectiveDemoPassword = () =>
  process.env.NODE_ENV === 'production' || process.env.CLM_DISABLE_DEMO_PASSWORDS === 'true'
    ? ''
    : process.env.CLM_DEMO_PASSWORD || 'UED@Demo2026!';

function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString('hex');
  return salt + ':' + crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, encoded: string) {
  const [salt, hash] = encoded.split(':');
  if (!salt || !hash) return false;
  const expected = Buffer.from(hash, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function safeEqualText(actualText: string, expectedText: string) {
  if (!expectedText) return false;
  const a = crypto.createHash('sha256').update(actualText).digest();
  const b = crypto.createHash('sha256').update(expectedText).digest();
  return crypto.timingSafeEqual(a, b);
}

function rootPasswordMatches(password: string) {
  const expected = effectiveAdminPassword();
  if (expected.length < 12) return false;
  return safeEqualText(password, expected);
}

export function invalidateAccountSessions(id: string) {
  for (const [token, s] of sessions) if (s.id === id) sessions.delete(token);
}

export function issueTrustedSession(id: string) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { id, admin: false, trustedSso: true, expires: Date.now() + 8 * 60 * 60 * 1000 });
  return token;
}

export function getSession(req: Request, db: ClmDatabaseState) {
  const token = req.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
  const s = token ? sessions.get(token) : undefined;
  if (!s || s.expires <= Date.now()) {
    if (token) sessions.delete(token);
    return undefined;
  }
  if (s.admin && s.id === ROOT_ID) return { ...s, role: 'admin' as UserRole };
  const a = db.accounts?.[s.id];
  const role = db.roleAssignments[s.id]?.assignedRole;
  if (
    (a && a.status !== 'active') ||
    !role ||
    role === 'unassigned' ||
    role === 'admin' ||
    db.roleAssignments[s.id]?.active === false
  ) {
    return undefined;
  }
  return { ...s, role };
}

export function accountProfiles(db: ClmDatabaseState, hr: UserProfile[]) {
  const result = hr
    .filter((u) => db.accounts?.[u.id]?.status !== 'deleted')
    .map((u) => {
      const a = db.accounts?.[u.id];
      return a
        ? {
            ...u,
            fullName: a.fullName,
            email: a.email,
            employeeCode: a.employeeCode,
            unitId: a.unitId,
            unitName: a.unitName,
            status: a.status === 'active' ? ('active' as const) : ('locked' as const),
            username: a.username,
            managedAccount: true,
          }
        : {
            ...u,
            username: u.id === ROOT_ID ? effectiveAdminUsername() : u.email.split('@')[0] || u.employeeCode,
          };
    });
  for (const a of Object.values(db.accounts ?? {})) {
    if (a.status === 'deleted' || result.some((u) => u.id === a.id)) continue;
    const role = db.roleAssignments[a.id]?.assignedRole ?? 'unassigned';
    result.push({
      id: a.id,
      fullName: a.fullName,
      email: a.email,
      employeeCode: a.employeeCode,
      unitId: a.unitId,
      unitName: a.unitName,
      title: a.kind === 'partner' ? 'Đối tác' : 'Cán bộ',
      role: role === 'unassigned' ? 'creator' : role,
      roleLabel: role === 'unassigned' ? 'Chưa cấp quyền' : role,
      status: a.status === 'active' ? 'active' : 'locked',
      lastLogin: '',
      username: a.username,
      managedAccount: true,
    });
  }
  return result;
}

export function registerAccountApi(
  app: Express,
  db: ClmDatabaseState,
  load: () => Promise<{ users: UserProfile[]; departments: Department[] }>,
  save: () => void,
) {
  db.accounts ??= {};
  db.accountEvents ??= [];
  const accounts = db.accounts;
  const events = db.accountEvents;

  const accountList = async () => {
    const { users, departments } = await load();
    const list: ManagedAccount[] = users.map(
      (u) =>
        accounts[u.id] ?? {
          id: u.id,
          employeeCode: u.employeeCode,
          fullName: u.fullName,
          username: u.id === ROOT_ID ? effectiveAdminUsername() : u.email.split('@')[0] || u.employeeCode,
          email: u.email,
          phone: '',
          unitId: u.unitId,
          unitName: u.unitName,
          kind: u.role === 'partner' ? 'partner' : 'internal',
          status: 'active',
        },
    );
    return { departments, users, list: list.filter((a) => a.status !== 'deleted') };
  };

  function guard(req: Request, res: Response, next: NextFunction) {
    if (getSession(req, db)?.role !== 'admin') {
      fail(res, 401, 'Vui lòng đăng nhập bằng tài khoản Admin.');
      return;
    }
    next();
  }

  function event(account: ManagedAccount, action: string, before: string, after: string, reason: string) {
    events.unshift({
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      actor: db.fallbackAdminUser.fullName,
      account: account.fullName + ' (' + account.employeeCode + ')',
      action,
      before,
      after,
      reason,
    });
    save();
  }

  function buildGrant(
    id: string,
    kind: ManagedAccount['kind'],
    homeUnit: string,
    departments: Department[],
    b: Record<string, unknown>,
    creating = false,
  ): StaffRoleAssignment {
    const requested = (b.assignedRole ?? 'unassigned') as AssignableRole;
    if (
      !GRANT_ROLES.includes(requested) ||
      (requested === 'partner' && kind !== 'partner') ||
      (kind === 'partner' && !['partner', 'unassigned'].includes(requested))
    ) {
      throw new Error('Vai trò không phù hợp; không được cấp quyền Admin.');
    }
    const active = requested !== 'unassigned' && (creating || b.active === true);
    const validCategories = [...new Set(db.templates.map((t) => t.category))];
    const unitIds = Array.isArray(b.unitIds)
      ? [...new Set<string>(b.unitIds.map(String))]
      : creating
        ? [homeUnit]
        : [];
    const categories = Array.isArray(b.categories)
      ? [...new Set<string>(b.categories.map(String))]
      : creating
        ? validCategories
        : [];
    const extra = Array.isArray(b.extraPermissions) ? [...new Set<string>(b.extraPermissions.map(String))] : [];
    const allowed = new Set(ROLE_PERMISSIONS[requested].optional.map((p) => p.id));
    if (extra.some((pid) => !allowed.has(pid))) throw new Error('Quyền bổ sung không thuộc vai trò đã chọn.');
    if (
      active &&
      requested !== 'partner' &&
      (!unitIds.length ||
        !categories.length ||
        unitIds.some((x) => !departments.some((d) => d.id === x)) ||
        categories.some((x) => !validCategories.includes(x)))
    ) {
      throw new Error('Chọn ít nhất một đơn vị và một loại hợp đồng hợp lệ.');
    }
    return {
      staffId: id,
      assignedRole: active ? requested : 'unassigned',
      active,
      roleLocked: true,
      assignedBy: db.fallbackAdminUser.fullName,
      assignedAt: new Date().toISOString(),
      note: norm(b.reason),
      unitIds: active && requested !== 'partner' ? unitIds : [],
      categories: active && requested !== 'partner' ? categories : [],
      extraPermissions: active ? extra : [],
      revokedAt: !active && !creating ? new Date().toISOString() : undefined,
    };
  }

  function grantSummary(a?: StaffRoleAssignment) {
    if (!a || a.active === false || a.assignedRole === 'unassigned') return 'Chưa cấp quyền';
    const optional = ROLE_PERMISSIONS[a.assignedRole].optional
      .filter((p) => a.extraPermissions?.includes(p.id))
      .map((p) => p.label);
    const labels: Record<AssignableRole, string> = {
      admin: 'Quản trị viên',
      unassigned: 'Chưa cấp quyền',
      creator: 'Người tạo hợp đồng',
      reviewer: 'Người thẩm định hợp đồng',
      approver: 'Người duyệt hợp đồng',
      manager: 'Người quản lý hệ thống',
      partner: 'Đối tác',
    };
    return labels[a.assignedRole] + (optional.length ? ' · Bổ sung: ' + optional.join('; ') : '');
  }

  app.post('/api/auth/login', async (req, res) => {
    const username = norm(req.body?.username).toLowerCase();
    const password = String(req.body?.password ?? '');
    const key = req.ip || 'local';
    const now = Date.now();
    const limit = attempts.get(key);
    if (limit && limit.until > now && limit.count >= 8) return fail(res, 429, 'Thử lại sau 5 phút.');
    if (!username || !password || password.length > 256)
      return fail(res, 400, 'Vui lòng nhập tên đăng nhập và mật khẩu.');

    const { list, users } = await accountList();
    let id: string | undefined;
    let admin = false;

    const adminUserLower = effectiveAdminUsername().toLowerCase();
    if (
      username === adminUserLower ||
      username === db.fallbackAdminUser.email.toLowerCase() ||
      username === db.fallbackAdminUser.employeeCode.toLowerCase()
    ) {
      const expectedAdminPass = effectiveAdminPassword();
      if (!expectedAdminPass || expectedAdminPass.length < 12)
        return fail(res, 503, 'Chưa cấu hình CLM_ADMIN_PASSWORD tối thiểu 12 ký tự.');
      if (rootPasswordMatches(password)) {
        id = ROOT_ID;
        admin = true;
      }
    } else {
      const a = list.find(
        (acc) =>
          acc.id !== ROOT_ID &&
          acc.status === 'active' &&
          [acc.username, acc.email, acc.employeeCode].some((v) => v.toLowerCase() === username),
      );
      const grant = a ? db.roleAssignments[a.id] : undefined;
      const hasValidRole = Boolean(
        grant && grant.assignedRole && grant.assignedRole !== 'unassigned' && grant.active !== false,
      );
      if (a && hasValidRole) {
        if (a.passwordHash) {
          if (verifyPassword(password, a.passwordHash)) id = a.id;
        } else {
          const demoPass = effectiveDemoPassword();
          if (demoPass && safeEqualText(password, demoPass)) id = a.id;
        }
      }
    }

    if (!id) {
      attempts.set(key, {
        count: limit && limit.until > now ? limit.count + 1 : 1,
        until: limit && limit.until > now ? limit.until : now + 300000,
      });
      return fail(res, 401, 'Tên đăng nhập / mật khẩu không đúng hoặc tài khoản chưa được Admin cấp quyền.');
    }

    attempts.delete(key);
    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, { id, admin, expires: now + 8 * 60 * 60 * 1000 });
    const user = users.find((u) => u.id === id) ?? (admin ? db.fallbackAdminUser : null);
    if (!user) {
      sessions.delete(token);
      return fail(res, 403, 'Không có tài khoản CLM hợp lệ.');
    }
    const assignedRole = admin ? 'admin' : (db.roleAssignments[id]?.assignedRole as UserRole);
    res.json({
      success: true,
      token,
      user: { ...user, role: assignedRole },
      assignedRole,
    });
  });

  app.get('/api/auth/me', async (req, res) => {
    const s = getSession(req, db);
    if (!s) return fail(res, 401, 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.');
    const { users } = await load();
    const user = users.find((u) => u.id === s.id) ?? (s.role === 'admin' ? db.fallbackAdminUser : null);
    if (!user) return fail(res, 404, 'Không tìm thấy hồ sơ người dùng.');
    res.json({
      success: true,
      user: { ...user, role: s.role },
      assignedRole: s.role,
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const token = req.get('authorization')?.match(/^Bearer (.+)$/i)?.[1];
    if (token) sessions.delete(token);
    res.json({ success: true });
  });

  app.get('/api/admin/leadership-status', guard, (_req, res) => {
    res.json({ success: true, leadershipStatus: db.leadershipStatus });
  });

  app.patch('/api/admin/leadership-status', guard, (req, res) => {
    const body = req.body ?? {};
    db.leadershipStatus = {
      ...db.leadershipStatus,
      ...(typeof body.principalAvailable === 'boolean' ? { principalAvailable: body.principalAvailable } : {}),
      ...(typeof body.vicePrincipalAvailable === 'boolean'
        ? { vicePrincipalAvailable: body.vicePrincipalAvailable }
        : {}),
      note: body.note !== undefined ? String(body.note) : db.leadershipStatus.note,
      updatedAt: new Date().toISOString(),
      updatedBy: db.fallbackAdminUser.fullName,
    };
    save();
    res.json({ success: true, leadershipStatus: db.leadershipStatus });
  });

  app.get('/api/admin/accounts', guard, async (_req, res) => {
    const { departments, list } = await accountList();
    const categories = [...new Set(db.templates.map((t) => t.category))];
    res.json({
      success: true,
      adminName: db.fallbackAdminUser.fullName,
      leadershipStatus: db.leadershipStatus,
      hrSourceConfig: db.hrSourceConfig,
      accounts: list.map((a) => ({
        ...publicAccount(a),
        assignment: db.roleAssignments[a.id] ?? null,
        effectivePermissions: effectivePermissionIds(
          db.roleAssignments[a.id]?.assignedRole ?? 'unassigned',
          db.roleAssignments[a.id],
        ),
      })),
      departments,
      categories,
      events,
      permissionPolicy: ROLE_PERMISSIONS,
    });
  });

  app.post('/api/admin/accounts', guard, async (req, res) => {
    const { list, departments } = await accountList();
    const b = req.body ?? {};
    const employeeCode = norm(b.employeeCode);
    const fullName = norm(b.fullName);
    const username = norm(b.username);
    const email = norm(b.email);
    const phone = norm(b.phone);
    const kind = b.kind === 'partner' ? 'partner' : 'internal';
    const unit = departments.find((u) => u.id === b.unitId);
    const password = String(b.password ?? '');
    if (
      !employeeCode ||
      !fullName ||
      !username ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      (!unit && kind === 'internal') ||
      password.length < 12 ||
      password.length > 256
    ) {
      return fail(res, 400, 'Kiểm tra mã, họ tên, username, email, đơn vị và mật khẩu (12–256 ký tự).');
    }
    if (
      username.toLowerCase() === effectiveAdminUsername().toLowerCase() ||
      [...list, ...Object.values(accounts)].some((a) =>
        [a.employeeCode, a.username, a.email].some((v) =>
          [employeeCode, username, email].some((x) => x.toLowerCase() === v.toLowerCase()),
        ),
      )
    ) {
      return fail(res, 409, 'Mã tài khoản, tên đăng nhập hoặc email đã tồn tại.');
    }
    const id = 'clm-' + crypto.randomUUID();
    const a: ManagedAccount = {
      id,
      employeeCode,
      fullName,
      username,
      email,
      phone,
      kind,
      unitId: kind === 'partner' ? 'external' : unit!.id,
      unitName: kind === 'partner' ? 'Đối tác bên ngoài' : unit!.name,
      status: b.status === 'locked' ? 'locked' : 'active',
      passwordHash: hashPassword(password),
    };
    let assignment: StaffRoleAssignment;
    try {
      assignment = buildGrant(id, kind, a.unitId, departments, b, true);
    } catch (err) {
      return fail(res, 400, (err as Error).message);
    }
    accounts[id] = a;
    db.roleAssignments[id] = assignment;
    event(a, 'Tạo tài khoản', '—', grantSummary(assignment), norm(b.reason) || 'Khởi tạo tài khoản và cấp quyền theo vai trò');
    res.status(201).json({
      success: true,
      account: publicAccount(a),
      assignment,
      effectivePermissions: effectivePermissionIds(assignment.assignedRole, assignment),
    });
  });

  app.patch('/api/admin/accounts/:id', guard, async (req, res) => {
    const id = String(req.params.id);
    const b = req.body ?? {};
    if (id === ROOT_ID) return fail(res, 403, 'Không thể sửa tài khoản Admin gốc.');
    const { list, departments } = await accountList();
    const orig = list.find((a) => a.id === id);
    if (!orig) return fail(res, 404, 'Không tìm thấy tài khoản.');
    const a = { ...orig };
    const action = norm(b.action);
    if (['lock', 'unlock', 'delete'].includes(action)) {
      if (!norm(b.reason)) return fail(res, 400, 'Vui lòng nhập lý do.');
      const before = a.status;
      a.status = action === 'lock' ? 'locked' : action === 'unlock' ? 'active' : 'deleted';
      accounts[id] = a;
      invalidateAccountSessions(id);
      if (action === 'delete' && db.roleAssignments[id]) {
        db.roleAssignments[id].active = false;
        db.roleAssignments[id].assignedRole = 'unassigned';
      }
      event(
        a,
        action === 'lock' ? 'Khóa tài khoản' : action === 'unlock' ? 'Mở khóa tài khoản' : 'Vô hiệu hóa tài khoản',
        before,
        a.status,
        norm(b.reason),
      );
      return res.json({ success: true });
    }
    const fullName = norm(b.fullName);
    const username = norm(b.username);
    const email = norm(b.email);
    const employeeCode = norm(b.employeeCode);
    const unit = departments.find((u) => u.id === b.unitId);
    const kind = b.kind === 'partner' ? 'partner' : 'internal';
    if (!fullName || !username || !employeeCode || !/^\S+@\S+\.\S+$/.test(email) || (!unit && kind === 'internal'))
      return fail(res, 400, 'Thông tin tài khoản không hợp lệ.');
    if (
      username.toLowerCase() === effectiveAdminUsername().toLowerCase() ||
      [...list, ...Object.values(accounts)].some(
        (x) =>
          x.id !== id &&
          [x.username, x.email, x.employeeCode].some((v) =>
            [username, email, employeeCode].some((n) => n.toLowerCase() === v.toLowerCase()),
          ),
      )
    )
      return fail(res, 409, 'Thông tin định danh đã tồn tại.');
    const existingRole = db.roleAssignments[id]?.assignedRole ?? 'unassigned';
    if (existingRole !== 'unassigned' && (kind === 'partner') !== (existingRole === 'partner'))
      return fail(res, 400, 'Thu hồi quyền hiện tại trước khi đổi loại người dùng.');
    const password = String(b.password ?? '');
    if (password && (password.length < 12 || password.length > 256))
      return fail(res, 400, 'Mật khẩu phải dài 12–256 ký tự.');
    Object.assign(a, {
      fullName,
      username,
      email,
      employeeCode,
      phone: norm(b.phone),
      kind,
      unitId: kind === 'partner' ? 'external' : unit!.id,
      unitName: kind === 'partner' ? 'Đối tác bên ngoài' : unit!.name,
    });
    if (password) a.passwordHash = hashPassword(password);
    accounts[id] = a;
    invalidateAccountSessions(id);
    event(a, 'Sửa thông tin tài khoản', orig.fullName, a.fullName, norm(b.reason));
    res.json({ success: true });
  });

  app.patch('/api/admin/accounts/:id/permission', guard, async (req, res) => {
    const id = String(req.params.id);
    const b = req.body ?? {};
    if (id === ROOT_ID) return fail(res, 403, 'Không thể thay đổi Admin gốc.');
    const { list, departments } = await accountList();
    const a = list.find((acc) => acc.id === id);
    if (!a) return fail(res, 404, 'Không tìm thấy tài khoản.');
    const before = db.roleAssignments[id];
    if (!norm(b.reason)) return fail(res, 400, 'Vui lòng nhập lý do thay đổi quyền.');
    let assignment: StaffRoleAssignment;
    try {
      assignment = buildGrant(id, a.kind, a.unitId, departments, b);
    } catch (err) {
      return fail(res, 400, (err as Error).message);
    }
    db.roleAssignments[id] = assignment;
    invalidateAccountSessions(id);
    event(
      a,
      assignment.active ? 'Cấp / thay đổi quyền' : 'Thu hồi quyền',
      grantSummary(before),
      grantSummary(assignment),
      norm(b.reason),
    );
    res.json({
      success: true,
      assignment,
      effectivePermissions: effectivePermissionIds(assignment.assignedRole, assignment),
    });
  });
}
