import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  isUserRole,
  ROLE_LABEL,
  type UserRole,
} from "../constants/roles";
import {
  ApiError,
  apiRequest,
  AUTH_SESSION_KEY,
  getStoredToken,
  setStoredToken,
} from "../api/http";
import {
  getOrCreateCloudDemoSnapshot,
  readCloudDemoPasswords,
} from "./AdminContext";

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  department?: string;
  username?: string;
  employeeCode?: string;
  email?: string;
}

export interface DemoAccountPreset {
  key: string;
  role: UserRole;
  roleTitle: string;
  username: string;
  password: string;
  employeeCode: string;
  fullName: string;
  department: string;
  email: string;
  description: string;
}

export const DEMO_ACCOUNTS: DemoAccountPreset[] = [
  {
    key: "admin",
    role: "admin",
    roleTitle: "Quản trị viên (Admin Trường)",
    username: "admin",
    password: "UED@Admin2026",
    employeeCode: "UED-ADMIN-001",
    fullName: "TS. Quản trị viên Hệ thống (Admin Mẫu)",
    department: "Khoa Tin học / Quản trị Hệ thống",
    email: "admin.demo@clm-template.edu.vn",
    description: "Quản lý kho cán bộ, tạo tài khoản, phân quyền vai trò & bật/tắt vắng mặt BGH.",
  },
  {
    key: "creator",
    role: "creator",
    roleTitle: "Người tạo hợp đồng",
    username: "nguoi-tao-a.demo",
    password: "UED@Demo2026!",
    employeeCode: "UED-KTIN-018",
    fullName: "ThS. Giảng viên Khởi tạo A (Khoa Tin học – Mẫu)",
    department: "Khoa Tin học",
    email: "nguoi-tao-a.demo@clm-template.edu.vn",
    description: "Soạn thảo hợp đồng từ 3 mẫu chuẩn, mời đối tác OTP, xin ngoại lệ & theo dõi nghĩa vụ.",
  },
  {
    key: "reviewer",
    role: "reviewer",
    roleTitle: "Người thẩm định hợp đồng",
    username: "phapche.demo",
    password: "UED@Demo2026!",
    employeeCode: "UED-TCHC-012",
    fullName: "ThS. Chuyên viên Thẩm định Pháp chế (Mẫu ẩn danh)",
    department: "Phòng Tổ chức - Hành chính & Pháp chế",
    email: "phapche.demo@clm-template.edu.vn",
    description: "Rà soát điều khoản khóa, đối chiếu phiên bản, duyệt ngoại lệ hoặc trả hồ sơ.",
  },
  {
    key: "approver",
    role: "approver",
    roleTitle: "Người phê duyệt (Ban Giám hiệu)",
    username: "hieutruong.demo",
    password: "UED@Demo2026!",
    employeeCode: "UED-BGH-001",
    fullName: "PGS.TS. Lãnh đạo Cấp cao 01 (Hiệu trưởng – Mẫu ẩn danh)",
    department: "Ban Giám hiệu",
    email: "hieutruong.demo@clm-template.edu.vn",
    description: "Phê duyệt / từ chối hồ sơ theo thẩm quyền, ủy quyền tự động khi vắng mặt & đồng bộ HEMIS.",
  },
  {
    key: "manager",
    role: "manager",
    roleTitle: "Người quản lý hệ thống CLM",
    username: "quanly.demo",
    password: "UED@Demo2026!",
    employeeCode: "UED-CNTT-001",
    fullName: "TS. Quản lý Nghiệp vụ Hệ thống CLM (Mẫu ẩn danh)",
    department: "Trung tâm Công nghệ Thông tin",
    email: "quanly.demo@clm-template.edu.vn",
    description: "Cấu hình mẫu hợp đồng, thư viện điều khoản, luồng duyệt, nhắc hạn & báo cáo vận hành.",
  },
  {
    key: "partner",
    role: "partner",
    roleTitle: "Đối tác bên ngoài",
    username: "doitac.demo",
    password: "UED@Demo2026!",
    employeeCode: "DT-ABC-001",
    fullName: "Công ty TNHH Giải pháp Số ABC (Đối tác Mẫu)",
    department: "Đối tác bên ngoài",
    email: "doitac.demo@abc-tech.vn",
    description: "Xác thực mã mời & OTP để xem hợp đồng chia sẻ, điền thông tin Bên B & gửi đề nghị ngoại lệ.",
  },
];

interface BackendLoginResponse {
  success: boolean;
  token: string;
  assignedRole: UserRole;
  user: {
    id: string;
    fullName: string;
    email?: string;
    employeeCode?: string;
    unitName?: string;
    username?: string;
    role?: UserRole;
  };
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  demoMode: boolean;
  backendOnline: boolean | null;
  isLocalHost: boolean;
  loginWithCredentials: (username: string, password: string) => Promise<AuthUser>;
  loginQuickDemo: (presetKey: string) => Promise<AuthUser>;
  acceptSession: (user: AuthUser, token?: string | null) => void;
  clearSession: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

const demoMode = import.meta.env.VITE_CLM_DEMO_MODE !== "false";

function readStoredUser(): AuthUser | null {
  try {
    const raw = sessionStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthUser;
    if (!parsed || !isUserRole(parsed.role) || !parsed.id || !parsed.name) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredUser(nextUser: AuthUser | null): void {
  try {
    if (nextUser) {
      sessionStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextUser));
    } else {
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function mapBackendUser(res: BackendLoginResponse): AuthUser {
  const role = isUserRole(res.assignedRole)
    ? res.assignedRole
    : isUserRole(res.user.role)
      ? res.user.role
      : "creator";
  return {
    id: res.user.id,
    name: res.user.fullName || ROLE_LABEL[role],
    role,
    department: res.user.unitName,
    username: res.user.username,
    employeeCode: res.user.employeeCode,
    email: res.user.email,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => readStoredUser());
  const [token, setToken] = useState<string | null>(() => getStoredToken());
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null);

  const isLocalHost =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");

  useEffect(() => {
    let active = true;

    async function checkBackendAndSso() {
      try {
        await apiRequest<{ ok: boolean }>("/api/health");
        if (active) setBackendOnline(true);
      } catch {
        if (active) setBackendOnline(false);
        return;
      }

      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const ssoToken = params.get("sso_token");
        if (ssoToken) {
          try {
            const exchanged = await apiRequest<BackendLoginResponse>(
              "/api/sso/exchange",
              {
                method: "POST",
                body: { ssoToken },
              },
            );
            const mapped = mapBackendUser(exchanged);
            if (active) {
              acceptSession(mapped, exchanged.token);
              params.delete("sso_token");
              const cleanQuery = params.toString();
              const cleanUrl =
                window.location.pathname + (cleanQuery ? `?${cleanQuery}` : "");
              window.history.replaceState({}, "", cleanUrl);
            }
          } catch {
            // Ignore invalid SSO token
          }
        }
      }
    }

    void checkBackendAndSso();
    return () => {
      active = false;
    };
  }, []);

  function acceptSession(nextUser: AuthUser, nextToken?: string | null) {
    if (!isUserRole(nextUser.role) || !nextUser.id || !nextUser.name) {
      throw new Error("Thông tin phiên đăng nhập không hợp lệ.");
    }
    setUser(nextUser);
    writeStoredUser(nextUser);
    if (nextToken !== undefined) {
      setToken(nextToken);
      setStoredToken(nextToken);
    }
  }

  function clearSession() {
    const activeToken = token;
    setUser(null);
    setToken(null);
    writeStoredUser(null);
    setStoredToken(null);
    if (activeToken && !activeToken.startsWith("demo_")) {
      void apiRequest("/api/auth/logout", {
        method: "POST",
        token: activeToken,
      }).catch(() => undefined);
    }
  }

  async function loginWithCredentials(
    rawUsername: string,
    password: string,
  ): Promise<AuthUser> {
    const normalized = rawUsername.trim().toLowerCase();
    if (!normalized || !password) {
      throw new Error("Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.");
    }

    try {
      const res = await apiRequest<BackendLoginResponse>("/api/auth/login", {
        method: "POST",
        body: { username: rawUsername.trim(), password },
      });
      setBackendOnline(true);
      const nextUser = mapBackendUser(res);
      acceptSession(nextUser, res.token);
      return nextUser;
    } catch (err) {
      if (err instanceof ApiError && !err.isOffline) {
        throw err;
      }

      setBackendOnline(false);
      if (!demoMode) {
        throw new Error("Không kết nối được máy chủ xác thực CLM.");
      }

      const cloudSnap = getOrCreateCloudDemoSnapshot();
      const cloudPwMap = readCloudDemoPasswords();
      const matchedAcc = cloudSnap.accounts.find(
        (acc) =>
          acc.status !== "deleted" &&
          [acc.username, acc.email, acc.employeeCode].some(
            (val) => val.toLowerCase() === normalized,
          ),
      );

      if (matchedAcc) {
        if (matchedAcc.status === "locked") {
          throw new Error("Tài khoản này hiện đang bị khóa bởi Quản trị viên.");
        }
        const assignedRole =
          matchedAcc.id === "cb-admin-co"
            ? "admin"
            : matchedAcc.assignment?.active === false
              ? "unassigned"
              : (matchedAcc.assignment?.assignedRole ?? "unassigned");

        if (!isUserRole(assignedRole)) {
          throw new Error(
            "Tài khoản chưa được Quản trị hệ thống cấp quyền sử dụng CLM.",
          );
        }

        const expectedPw =
          cloudPwMap[matchedAcc.id] ??
          (matchedAcc.id === "cb-admin-co" ? "UED@Admin2026" : "UED@Demo2026!");

        if (password !== expectedPw) {
          throw new Error("Tên đăng nhập hoặc mật khẩu không chính xác.");
        }

        const fallbackUser: AuthUser = {
          id: matchedAcc.id,
          name: matchedAcc.fullName,
          role: assignedRole,
          department: matchedAcc.unitName,
          username: matchedAcc.username,
          employeeCode: matchedAcc.employeeCode,
          email: matchedAcc.email,
        };
        acceptSession(fallbackUser, `demo_${matchedAcc.id}`);
        return fallbackUser;
      }

      const preset = DEMO_ACCOUNTS.find((acc) =>
        [acc.username, acc.email, acc.employeeCode].some(
          (val) => val.toLowerCase() === normalized,
        ),
      );
      if (!preset || preset.password !== password) {
        throw new Error("Tên đăng nhập hoặc mật khẩu không chính xác.");
      }

      const fallbackUser: AuthUser = {
        id: `demo-${preset.key}`,
        name: preset.fullName,
        role: preset.role,
        department: preset.department,
        username: preset.username,
        employeeCode: preset.employeeCode,
        email: preset.email,
      };
      acceptSession(fallbackUser, `demo_${preset.key}`);
      return fallbackUser;
    }
  }

  async function loginQuickDemo(presetKey: string): Promise<AuthUser> {
    const preset = DEMO_ACCOUNTS.find((item) => item.key === presetKey);
    if (!preset) {
      throw new Error("Không tìm thấy tài khoản mẫu.");
    }
    try {
      return await loginWithCredentials(preset.username, preset.password);
    } catch {
      const fallbackUser: AuthUser = {
        id: `demo-${preset.key}`,
        name: preset.fullName,
        role: preset.role,
        department: preset.department,
        username: preset.username,
        employeeCode: preset.employeeCode,
        email: preset.email,
      };
      acceptSession(fallbackUser, `demo_${preset.key}`);
      return fallbackUser;
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        demoMode,
        backendOnline,
        isLocalHost,
        loginWithCredentials,
        loginQuickDemo,
        acceptSession,
        clearSession,
      }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("AuthProvider chưa được cấu hình.");
  }
  return context;
}
