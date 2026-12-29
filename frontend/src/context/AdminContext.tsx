import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  changeAdminAccountState,
  createAdminAccount,
  fetchAdminAccounts,
  updateAdminAccount,
  updateAdminAccountPermission,
  updateLeadershipStatus,
  type AdminAccountEvent,
  type AdminAccountsSnapshot,
  type AdminDepartment,
  type AdminManagedAccount,
  type AssignableRole,
  type CreateAdminAccountPayload,
  type HrSourceConfigSummary,
  type LeadershipStatus,
  type RolePermissionPolicy,
  type UpdateAdminAccountPayload,
  type UpdatePermissionPayload,
} from "../api/adminApi";
import { ApiError } from "../api/http";

export const ADMIN_ROLE_LABELS: Record<AssignableRole, string> = {
  unassigned: "Chưa cấp quyền",
  admin: "Admin (Quản trị tài khoản)",
  creator: "Người tạo hợp đồng",
  reviewer: "Người thẩm định hợp đồng",
  approver: "Người duyệt hợp đồng",
  manager: "Người quản lý hệ thống",
  partner: "Đối tác bên ngoài",
};

const FALLBACK_DEPARTMENTS: AdminDepartment[] = [
  { id: "unit-bgh", code: "BGH", name: "Ban Giám hiệu", headName: "PGS.TS. Lãnh đạo Cấp cao 01", memberCount: 2, active: true },
  { id: "unit-khoa-th", code: "KHOA_TIN", name: "Khoa Tin học", headName: "TS. Trưởng khoa Chuyên môn 01", memberCount: 3, active: true },
  { id: "unit-khoa-toan", code: "KHOA_TOAN", name: "Khoa Toán", headName: "TS. Giảng viên Khởi tạo B", memberCount: 1, active: true },
  { id: "unit-tchc", code: "TCHC", name: "Phòng Tổ chức - Hành chính & Pháp chế", headName: "ThS. Chuyên viên Pháp chế", memberCount: 1, active: true },
  { id: "unit-khtc", code: "KHTC", name: "Phòng Kế hoạch - Tài chính", headName: "ThS. Cán bộ Tài chính 01", memberCount: 1, active: true },
  { id: "unit-khhtqt", code: "KHHTQT", name: "Phòng Khoa học & Hợp tác Quốc tế", headName: "TS. Trưởng phòng KH-CNTT-HTQT", memberCount: 1, active: true },
  { id: "unit-cntt", code: "CNTT", name: "Trung tâm Công nghệ Thông tin", headName: "TS. Quản lý Nghiệp vụ Hệ thống CLM", memberCount: 1, active: true },
  { id: "unit-csvc", code: "CSVC", name: "Phòng Cơ sở vật chất", headName: "CN. Chuyên viên Mua sắm & CSVC", memberCount: 1, active: true },
];

const FALLBACK_CATEGORIES = [
  "Hợp đồng lao động chuyên môn",
  "Hợp đồng thỉnh giảng",
  "Hợp đồng kinh tế / Mua sắm",
];

const FALLBACK_POLICY: Record<AssignableRole, RolePermissionPolicy> = {
  unassigned: { basic: [], optional: [] },
  admin: { basic: [], optional: [] },
  creator: {
    basic: [
      { id: "contract.read", label: "Xem và theo dõi hợp đồng thuộc phạm vi được giao" },
      { id: "contract.create", label: "Khởi tạo hợp đồng, chọn mẫu hoặc đăng ký mẫu đối tác" },
      { id: "contract.draft.edit", label: "Nhập, sửa bản nháp và hồ sơ bị trả lại" },
      { id: "contract.invite", label: "Mời đối tác nhập thông tin bằng liên kết/OTP" },
      { id: "contract.exception.request", label: "Đề nghị ngoại lệ điều khoản" },
      { id: "contract.submit", label: "Gửi hồ sơ thẩm định" },
      { id: "milestone.read", label: "Theo dõi mốc nghĩa vụ và nhắc hạn của hồ sơ" },
    ],
    optional: [
      { id: "milestone.create", label: "Thêm mốc nghiệm thu, thanh toán hoặc thanh lý" },
      { id: "milestone.complete", label: "Ghi nhận hoàn tất mốc và chứng từ tham chiếu" },
    ],
  },
  reviewer: {
    basic: [
      { id: "contract.read", label: "Xem hồ sơ hợp đồng được phân công thẩm định" },
      { id: "contract.review", label: "Rà soát nội dung, trường dữ liệu và điều khoản" },
      { id: "contract.exception.review", label: "Xem xét và xử lý đề nghị ngoại lệ" },
      { id: "contract.return", label: "Trả hồ sơ kèm lý do, yêu cầu chỉnh sửa" },
      { id: "contract.forward", label: "Chuyển hồ sơ đủ điều kiện sang người duyệt" },
    ],
    optional: [
      { id: "milestone.read", label: "Xem mốc nghĩa vụ của hồ sơ được phân công (chỉ đọc)" },
    ],
  },
  approver: {
    basic: [
      { id: "contract.read", label: "Xem hồ sơ trình duyệt thuộc phạm vi được giao" },
      { id: "contract.approve", label: "Phê duyệt đúng thẩm quyền, loại, giá trị và phiên bản" },
      { id: "contract.reject", label: "Từ chối phê duyệt kèm lý do" },
    ],
    optional: [
      { id: "report.read", label: "Tra cứu báo cáo, sổ đăng ký và xuất báo cáo trong phạm vi" },
      { id: "milestone.read", label: "Xem mốc nghĩa vụ của hồ sơ được phân công (chỉ đọc)" },
      { id: "hemis.sync", label: "Đồng bộ hồ sơ đã duyệt sang HEMIS theo thẩm quyền" },
    ],
  },
  manager: {
    basic: [
      { id: "template.read", label: "Xem danh mục mẫu và cấu hình nghiệp vụ" },
      { id: "template.create", label: "Tạo mẫu hợp đồng và cấu hình phiên bản" },
      { id: "template.update", label: "Chỉnh sửa mẫu, điều khoản, trường nhập liệu" },
      { id: "workflow.configure", label: "Cấu hình ma trận/luồng phê duyệt theo quy định" },
    ],
    optional: [
      { id: "template.delete", label: "Xóa mẫu hợp đồng trong phạm vi được cấp" },
    ],
  },
  partner: {
    basic: [
      { id: "partner.invited.read", label: "Truy cập hồ sơ được mời sau xác thực OTP" },
      { id: "partner.fields.edit", label: "Điền các trường được phép của bên đối tác" },
      { id: "partner.exception.request", label: "Gửi đề nghị ngoại lệ điều khoản" },
      { id: "partner.status.read", label: "Theo dõi trạng thái được chia sẻ" },
    ],
    optional: [],
  },
};

const CLOUD_SNAPSHOT_KEY = "clm_cloud_admin_snapshot_v2";
const CLOUD_PASSWORDS_KEY = "clm_cloud_account_passwords_v2";

export function readCloudDemoSnapshot(): AdminAccountsSnapshot | null {
  try {
    const raw = localStorage.getItem(CLOUD_SNAPSHOT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AdminAccountsSnapshot;
  } catch {
    return null;
  }
}

export function writeCloudDemoSnapshot(snap: AdminAccountsSnapshot): void {
  try {
    localStorage.setItem(CLOUD_SNAPSHOT_KEY, JSON.stringify(snap));
  } catch {
    // Ignore storage errors
  }
}

export function readCloudDemoPasswords(): Record<string, string> {
  try {
    const raw = localStorage.getItem(CLOUD_PASSWORDS_KEY);
    return raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function writeCloudDemoPassword(accountId: string, password: string): void {
  try {
    const map = readCloudDemoPasswords();
    map[accountId] = password;
    localStorage.setItem(CLOUD_PASSWORDS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

export function getOrCreateCloudDemoSnapshot(): AdminAccountsSnapshot {
  const existing = readCloudDemoSnapshot();
  if (existing && Array.isArray(existing.accounts) && existing.accounts.length > 0) {
    return existing;
  }
  const fresh = createFallbackSnapshot();
  writeCloudDemoSnapshot(fresh);
  return fresh;
}

function createFallbackSnapshot(): AdminAccountsSnapshot {
  const now = new Date().toISOString();
  const allUnitIds = FALLBACK_DEPARTMENTS.map((d) => d.id);
  return {
    success: true,
    adminName: "TS. Quản trị viên Hệ thống (Admin Mẫu)",
    leadershipStatus: {
      principalStaffId: "cb-hieu-truong",
      principalName: "PGS.TS. Lãnh đạo Cấp cao 01 (Hiệu trưởng – Mẫu ẩn danh)",
      principalAvailable: true,
      vicePrincipalStaffId: "cb-pho-ht",
      vicePrincipalName: "PGS.TS. Lãnh đạo Cấp cao 02 (Phó Hiệu trưởng – Mẫu ẩn danh)",
      vicePrincipalAvailable: true,
      updatedAt: now,
      updatedBy: "TS. Quản trị viên Hệ thống (Admin Mẫu)",
    },
    hrSourceConfig: {
      hrApiBaseUrl: "http://127.0.0.1:4001",
      donViId: "11111111-2222-4333-8444-555555550001",
      sourceLabel: "Kho dữ liệu Nhân sự & Đơn vị Độc lập (Chế độ Cloud Demo)",
      connected: false,
      isAutoGeneratedSeed: true,
    },
    departments: FALLBACK_DEPARTMENTS,
    categories: FALLBACK_CATEGORIES,
    permissionPolicy: FALLBACK_POLICY,
    accounts: [
      {
        id: "cb-admin-co",
        employeeCode: "UED-ADMIN-001",
        fullName: "TS. Quản trị viên Hệ thống (Admin Mẫu)",
        username: "admin",
        email: "admin.demo@clm-template.edu.vn",
        phone: "0900000101",
        unitId: "unit-khoa-th",
        unitName: "Khoa Tin học",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-admin-co", assignedRole: "admin", active: true, roleLocked: true, assignedBy: "Hệ thống", assignedAt: now },
        effectivePermissions: [],
      },
      {
        id: "cb-hieu-truong",
        employeeCode: "UED-BGH-001",
        fullName: "PGS.TS. Lãnh đạo Cấp cao 01 (Hiệu trưởng – Mẫu ẩn danh)",
        username: "hieutruong.demo",
        email: "hieutruong.demo@clm-template.edu.vn",
        phone: "0900000102",
        unitId: "unit-bgh",
        unitName: "Ban Giám hiệu",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-hieu-truong", assignedRole: "approver", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now, unitIds: allUnitIds, categories: FALLBACK_CATEGORIES },
        effectivePermissions: FALLBACK_POLICY.approver.basic.map((p) => p.id),
      },
      {
        id: "cb-pho-ht",
        employeeCode: "UED-BGH-002",
        fullName: "PGS.TS. Lãnh đạo Cấp cao 02 (Phó Hiệu trưởng – Mẫu ẩn danh)",
        username: "phohieutruong.demo",
        email: "phohieutruong.demo@clm-template.edu.vn",
        phone: "0900000103",
        unitId: "unit-bgh",
        unitName: "Ban Giám hiệu",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-pho-ht", assignedRole: "approver", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now, unitIds: allUnitIds, categories: FALLBACK_CATEGORIES },
        effectivePermissions: FALLBACK_POLICY.approver.basic.map((p) => p.id),
      },
      {
        id: "cb-gv-ha",
        employeeCode: "UED-KTIN-018",
        fullName: "ThS. Giảng viên Khởi tạo A (Khoa Tin học – Mẫu)",
        username: "nguoi-tao-a.demo",
        email: "nguoi-tao-a.demo@clm-template.edu.vn",
        phone: "0900000106",
        unitId: "unit-khoa-th",
        unitName: "Khoa Tin học",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-gv-ha", assignedRole: "creator", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now, unitIds: ["unit-khoa-th"], categories: FALLBACK_CATEGORIES },
        effectivePermissions: FALLBACK_POLICY.creator.basic.map((p) => p.id),
      },
      {
        id: "cb-phapche-huy",
        employeeCode: "UED-TCHC-012",
        fullName: "ThS. Chuyên viên Thẩm định Pháp chế (Mẫu ẩn danh)",
        username: "phapche.demo",
        email: "phapche.demo@clm-template.edu.vn",
        phone: "0900000105",
        unitId: "unit-tchc",
        unitName: "Phòng Tổ chức - Hành chính & Pháp chế",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-phapche-huy", assignedRole: "reviewer", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now, unitIds: allUnitIds, categories: FALLBACK_CATEGORIES },
        effectivePermissions: FALLBACK_POLICY.reviewer.basic.map((p) => p.id),
      },
      {
        id: "cb-qlht-cntt",
        employeeCode: "UED-CNTT-001",
        fullName: "TS. Quản lý Nghiệp vụ Hệ thống CLM (Mẫu ẩn danh)",
        username: "quanly.demo",
        email: "quanly.demo@clm-template.edu.vn",
        phone: "0900000111",
        unitId: "unit-cntt",
        unitName: "Trung tâm Công nghệ Thông tin",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-qlht-cntt", assignedRole: "manager", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now, unitIds: allUnitIds, categories: FALLBACK_CATEGORIES, extraPermissions: ["template.delete"] },
        effectivePermissions: [...FALLBACK_POLICY.manager.basic.map((p) => p.id), "template.delete"],
      },
      {
        id: "cb-cv-yen",
        employeeCode: "UED-CSVC-005",
        fullName: "CN. Chuyên viên Mua sắm & CSVC (Mẫu ẩn danh)",
        username: "csvc.demo",
        email: "csvc.demo@clm-template.edu.vn",
        phone: "0900000109",
        unitId: "unit-csvc",
        unitName: "Phòng Cơ sở vật chất",
        kind: "internal",
        status: "active",
        assignment: { staffId: "cb-cv-yen", assignedRole: "unassigned", active: false, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now },
        effectivePermissions: [],
      },
      {
        id: "dt-congty-abc",
        employeeCode: "DT-ABC-001",
        fullName: "Công ty TNHH Giải pháp Số ABC (Đối tác Mẫu)",
        username: "doitac.demo",
        email: "doitac.demo@abc-tech.vn",
        phone: "0905123456",
        unitId: "external",
        unitName: "Đối tác bên ngoài",
        kind: "partner",
        status: "active",
        assignment: { staffId: "dt-congty-abc", assignedRole: "partner", active: true, roleLocked: true, assignedBy: "Admin Trường", assignedAt: now },
        effectivePermissions: FALLBACK_POLICY.partner.basic.map((p) => p.id),
      },
    ],
    events: [
      {
        id: "evt-seed-1",
        timestamp: now,
        actor: "TS. Quản trị viên Hệ thống (Admin Mẫu)",
        account: "TS. Quản lý Nghiệp vụ Hệ thống CLM (UED-CNTT-001)",
        action: "Khởi tạo phân quyền mẫu",
        before: "Chưa cấp quyền",
        after: "Người quản lý hệ thống",
        reason: "Đồng bộ danh sách cán bộ từ Kho HR HEMIS V2.0",
      },
    ],
  };
}

interface AdminContextValue {
  loading: boolean;
  isLiveBackend: boolean;
  adminName: string;
  accounts: AdminManagedAccount[];
  departments: AdminDepartment[];
  categories: string[];
  events: AdminAccountEvent[];
  permissionPolicy: Record<AssignableRole, RolePermissionPolicy>;
  leadershipStatus: LeadershipStatus | null;
  hrSourceConfig: HrSourceConfigSummary | null;
  notice: { type: "success" | "error"; text: string } | null;
  clearNotice: () => void;
  refresh: () => Promise<void>;
  createAccount: (payload: CreateAdminAccountPayload) => Promise<void>;
  editAccount: (id: string, payload: UpdateAdminAccountPayload) => Promise<void>;
  toggleOrDeleteAccount: (
    id: string,
    action: "lock" | "unlock" | "delete",
    reason: string,
  ) => Promise<void>;
  savePermission: (id: string, payload: UpdatePermissionPayload) => Promise<void>;
  toggleLeadershipAvailability: (
    target: "principal" | "vicePrincipal",
    available: boolean,
  ) => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<AdminAccountsSnapshot>(() =>
    getOrCreateCloudDemoSnapshot(),
  );
  const [loading, setLoading] = useState(true);
  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const live = await fetchAdminAccounts();
      setSnapshot(live);
      setIsLiveBackend(true);
    } catch (err) {
      if (err instanceof ApiError && !err.isOffline && err.status !== 401) {
        setNotice({ type: "error", text: err.message });
      }
      setIsLiveBackend(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  function pushLocalEvent(
    accountLabel: string,
    action: string,
    before: string,
    after: string,
    reason: string,
  ): AdminAccountEvent {
    return {
      id: `evt-${Date.now()}`,
      timestamp: new Date().toISOString(),
      actor: snapshot.adminName,
      account: accountLabel,
      action,
      before,
      after,
      reason,
    };
  }

  async function createAccount(payload: CreateAdminAccountPayload) {
    if (isLiveBackend) {
      await createAdminAccount(payload);
      await refresh();
      setNotice({ type: "success", text: "Đã tạo tài khoản mới thành công." });
      return;
    }

    const unit =
      payload.kind === "partner"
        ? { id: "external", name: "Đối tác bên ngoài" }
        : snapshot.departments.find((d) => d.id === payload.unitId) ??
          snapshot.departments[0];
    const basicPerms =
      snapshot.permissionPolicy[payload.assignedRole]?.basic.map((p) => p.id) ??
      [];
    const newId = `demo-acc-${Date.now()}`;
    const newAcc: AdminManagedAccount = {
      id: newId,
      employeeCode: payload.employeeCode,
      fullName: payload.fullName,
      username: payload.username,
      email: payload.email,
      phone: payload.phone ?? "",
      kind: payload.kind,
      unitId: unit.id,
      unitName: unit.name,
      status: payload.status,
      hasPassword: true,
      assignment: {
        staffId: newId,
        assignedRole: payload.assignedRole,
        active: payload.assignedRole !== "unassigned",
        roleLocked: true,
        assignedBy: snapshot.adminName,
        assignedAt: new Date().toISOString(),
        unitIds: payload.unitIds ?? [unit.id],
        categories: payload.categories ?? snapshot.categories,
        extraPermissions: payload.extraPermissions ?? [],
      },
      effectivePermissions: [
        ...basicPerms,
        ...(payload.extraPermissions ?? []),
      ],
    };
    writeCloudDemoPassword(newId, payload.password);
    setSnapshot((prev) => {
      const next = {
        ...prev,
        accounts: [newAcc, ...prev.accounts],
        events: [
          pushLocalEvent(
            `${newAcc.fullName} (${newAcc.employeeCode})`,
            "Tạo tài khoản",
            "—",
            ADMIN_ROLE_LABELS[payload.assignedRole],
            payload.reason || "Khởi tạo tài khoản từ cổng Quản trị hệ thống",
          ),
          ...prev.events,
        ],
      };
      writeCloudDemoSnapshot(next);
      return next;
    });
    setNotice({
      type: "success",
      text: "Đã tạo tài khoản mới thành công.",
    });
  }

  async function editAccount(id: string, payload: UpdateAdminAccountPayload) {
    if (isLiveBackend) {
      await updateAdminAccount(id, payload);
      await refresh();
      setNotice({ type: "success", text: "Đã cập nhật thông tin tài khoản." });
      return;
    }

    const unit =
      payload.kind === "partner"
        ? { id: "external", name: "Đối tác bên ngoài" }
        : snapshot.departments.find((d) => d.id === payload.unitId) ??
          snapshot.departments[0];
    if (payload.password) {
      writeCloudDemoPassword(id, payload.password);
    }
    setSnapshot((prev) => {
      const next = {
        ...prev,
        accounts: prev.accounts.map((acc) =>
          acc.id === id
            ? {
                ...acc,
                employeeCode: payload.employeeCode,
                fullName: payload.fullName,
                username: payload.username,
                email: payload.email,
                phone: payload.phone ?? "",
                kind: payload.kind,
                unitId: unit.id,
                unitName: unit.name,
              }
            : acc,
        ),
        events: [
          pushLocalEvent(
            `${payload.fullName} (${payload.employeeCode})`,
            "Sửa thông tin tài khoản",
            id,
            payload.fullName,
            payload.reason || "Cập nhật hồ sơ tài khoản",
          ),
          ...prev.events,
        ],
      };
      writeCloudDemoSnapshot(next);
      return next;
    });
    setNotice({ type: "success", text: "Đã lưu thay đổi thông tin tài khoản." });
  }

  async function toggleOrDeleteAccount(
    id: string,
    action: "lock" | "unlock" | "delete",
    reason: string,
  ) {
    if (isLiveBackend) {
      await changeAdminAccountState(id, action, reason);
      await refresh();
      setNotice({ type: "success", text: "Đã cập nhật trạng thái tài khoản." });
      return;
    }

    const target = snapshot.accounts.find((a) => a.id === id);
    if (!target) return;
    setSnapshot((prev) => {
      const next = {
        ...prev,
        accounts:
          action === "delete"
            ? prev.accounts.filter((a) => a.id !== id)
            : prev.accounts.map((a) =>
                a.id === id
                  ? {
                      ...a,
                      status: (action === "lock" ? "locked" : "active") as
                        | "active"
                        | "locked",
                    }
                  : a,
              ),
        events: [
          pushLocalEvent(
            `${target.fullName} (${target.employeeCode})`,
            action === "lock"
              ? "Khóa tài khoản"
              : action === "unlock"
                ? "Mở khóa tài khoản"
                : "Vô hiệu hóa tài khoản",
            target.status,
            action,
            reason,
          ),
          ...prev.events,
        ],
      };
      writeCloudDemoSnapshot(next);
      return next;
    });
    setNotice({ type: "success", text: "Đã thực hiện thao tác tài khoản." });
  }

  async function savePermission(id: string, payload: UpdatePermissionPayload) {
    if (isLiveBackend) {
      await updateAdminAccountPermission(id, payload);
      await refresh();
      setNotice({ type: "success", text: "Đã lưu phân quyền sử dụng CLM." });
      return;
    }

    const target = snapshot.accounts.find((a) => a.id === id);
    if (!target) return;
    const prevRole = target.assignment?.assignedRole ?? "unassigned";
    const nextRole = payload.active ? payload.assignedRole : "unassigned";
    const basicPerms =
      snapshot.permissionPolicy[nextRole]?.basic.map((p) => p.id) ?? [];
    setSnapshot((prev) => {
      const next = {
        ...prev,
        accounts: prev.accounts.map((a) =>
          a.id === id
            ? {
                ...a,
                assignment: {
                  staffId: id,
                  assignedRole: nextRole,
                  active: payload.active && nextRole !== "unassigned",
                  roleLocked: true,
                  assignedBy: prev.adminName,
                  assignedAt: new Date().toISOString(),
                  unitIds: payload.unitIds,
                  categories: payload.categories,
                  extraPermissions: payload.extraPermissions,
                  note: payload.reason,
                },
                effectivePermissions: payload.active
                  ? [...basicPerms, ...payload.extraPermissions]
                  : [],
              }
            : a,
        ),
        events: [
          pushLocalEvent(
            `${target.fullName} (${target.employeeCode})`,
            payload.active ? "Cấp / thay đổi quyền" : "Thu hồi quyền",
            ADMIN_ROLE_LABELS[prevRole],
            ADMIN_ROLE_LABELS[nextRole],
            payload.reason,
          ),
          ...prev.events,
        ],
      };
      writeCloudDemoSnapshot(next);
      return next;
    });
    setNotice({ type: "success", text: "Đã lưu phân quyền sử dụng CLM." });
  }

  async function toggleLeadershipAvailability(
    target: "principal" | "vicePrincipal",
    available: boolean,
  ) {
    const patchPayload =
      target === "principal"
        ? { principalAvailable: available }
        : { vicePrincipalAvailable: available };

    if (isLiveBackend) {
      const updated = await updateLeadershipStatus(patchPayload);
      setSnapshot((prev) => ({
        ...prev,
        leadershipStatus: updated.leadershipStatus,
      }));
      setNotice({
        type: "success",
        text: "Đã cập nhật trạng thái công tác & ủy quyền Ban Giám hiệu.",
      });
      return;
    }

    setSnapshot((prev) => {
      const next = {
        ...prev,
        leadershipStatus: prev.leadershipStatus
          ? {
              ...prev.leadershipStatus,
              ...patchPayload,
              updatedAt: new Date().toISOString(),
            }
          : undefined,
      };
      writeCloudDemoSnapshot(next);
      return next;
    });
    setNotice({
      type: "success",
      text: "Đã cập nhật trạng thái công tác & ủy quyền Ban Giám hiệu.",
    });
  }

  return (
    <AdminContext.Provider
      value={{
        loading,
        isLiveBackend,
        adminName: snapshot.adminName,
        accounts: snapshot.accounts,
        departments: snapshot.departments,
        categories: snapshot.categories,
        events: snapshot.events,
        permissionPolicy: snapshot.permissionPolicy,
        leadershipStatus: snapshot.leadershipStatus ?? null,
        hrSourceConfig: snapshot.hrSourceConfig ?? null,
        notice,
        clearNotice: () => setNotice(null),
        refresh,
        createAccount,
        editAccount,
        toggleOrDeleteAccount,
        savePermission,
        toggleLeadershipAvailability,
      }}>
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("AdminProvider chưa được khởi tạo.");
  }
  return ctx;
}
