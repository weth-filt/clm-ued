import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import CreatorRoutes from "./CreatorRoutes";
import ReviewerRoutes from "./ReviewerRoutes";
import ApproverRoutes from "./ApproverRoutes";
import ManagerRoutes from "./ManagerRoutes";
import PartnerRoutes from "./PartnerRoutes";

import RoleGuard from "./RoleGuard";

import LoginPage from "../pages/auth/LoginPage";
import Card from "../components/ui/Card";

import { useAuth } from "../hooks/useAuth";

import {
  ROLES,
  ROLE_HOME,
  ROLE_LABEL,
  type UserRole,
} from "../constants/roles";

function RolePending({
  role,
  onLogout,
}: {
  role: UserRole;
  onLogout: () => void;
}) {
  return (
    <main
      style={{
        maxWidth: 720,
        margin: "48px auto",
        padding: 16,
      }}>
      <Card variant='shared' title={ROLE_LABEL[role]}>
        <p>Giao diện của vai trò này đang được triển khai.</p>

        <button
          type='button'
          className='ui-button ui-button-secondary'
          onClick={onLogout}>
          Đăng xuất khỏi giao diện
        </button>
      </Card>
    </main>
  );
}

export default function AppRoutes() {
  const { user, demoMode, clearSession } = useAuth();

  const navigate = useNavigate();

  const home =
    user ? ROLE_HOME[user.role]
    : demoMode ? "/creator"
    : "/login";

  function handleLogout() {
    clearSession();

    navigate("/login", {
      replace: true,
    });
  }

  return (
    <Routes>
      <Route path='/' element={<Navigate to={home} replace />} />

      <Route path='/login' element={<LoginPage />} />

      <Route
        path='/creator/*'
        element={
          <RoleGuard role='creator' allowDemo>
            <CreatorRoutes
              key={user?.id ?? "demo-creator"}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/reviewer/*'
        element={
          <RoleGuard role='reviewer' allowDemo>
            <ReviewerRoutes
              key={user?.id ?? "demo-reviewer"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/approver/*'
        element={
          <RoleGuard role='approver' allowDemo>
            <ApproverRoutes
              key={user?.id ?? "demo-approver"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/manager/*'
        element={
          <RoleGuard role='manager' allowDemo>
            <ManagerRoutes
              key={user?.id ?? "demo-manager"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      {/* Đối tác xác thực OTP riêng */}

      <Route
        path='/partner/*'
        element={
          user && user.role !== "partner" ?
            <Navigate to={ROLE_HOME[user.role]} replace />
          : <PartnerRoutes />
        }
      />

      {/* Các vai trò chưa triển khai */}

      {ROLES.filter(
        (role) =>
          role !== "creator" &&
          role !== "reviewer" &&
          role !== "approver" &&
          role !== "manager" &&
          role !== "partner",
      ).map((role) => (
        <Route
          key={role}
          path={ROLE_HOME[role] + "/*"}
          element={
            <RoleGuard role={role}>
              <RolePending role={role} onLogout={handleLogout} />
            </RoleGuard>
          }
        />
      ))}

      <Route path='*' element={<Navigate to={home} replace />} />
    </Routes>
  );
}
