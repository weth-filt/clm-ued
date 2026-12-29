import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  isUserRole,
  type UserRole,
} from "../constants/roles";

export interface AuthUser {
  id: string;
  name: string;
  role: UserRole;
  department?: string;
}

interface AuthState {
  user: AuthUser | null;

  demoMode: boolean;

  acceptSession: (user: AuthUser) => void;

  clearSession: () => void;
}

const AuthContext =
  createContext<AuthState | null>(null);

// Chỉ cho phép xem dữ liệu mẫu
// trong môi trường phát triển.
const demoMode =
  import.meta.env.DEV &&
  import.meta.env.VITE_CLM_DEMO_MODE !== "false";

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] =
    useState<AuthUser | null>(null);

  // Sau này nhận hồ sơ người dùng
  // do backend xác thực trả về.
  function acceptSession(nextUser: AuthUser) {
    if (
      !isUserRole(nextUser.role) ||
      !nextUser.id ||
      !nextUser.name
    ) {
      throw new Error(
        "Thông tin phiên đăng nhập không hợp lệ."
      );
    }

    setUser(nextUser);
  }

  function clearSession() {
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        demoMode,
        acceptSession,
        clearSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "AuthProvider chưa được cấu hình."
    );
  }

  return context;
}