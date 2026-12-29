import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import AdminRoutes from "./AdminRoutes";
import CreatorRoutes from "./CreatorRoutes";
import ReviewerRoutes from "./ReviewerRoutes";
import ApproverRoutes from "./ApproverRoutes";
import ManagerRoutes from "./ManagerRoutes";
import PartnerRoutes from "./PartnerRoutes";

import RoleGuard from "./RoleGuard";
import LoginPage from "../pages/auth/LoginPage";
import StaffPortalPage from "../pages/portal/StaffPortalPage";

import { useAuth } from "../hooks/useAuth";
import { ROLE_HOME } from "../constants/roles";

export default function AppRoutes() {
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();

  const home =
    !user ? "/login"
    : user.role === "partner" ? "/partner"
    : "/portal";

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <Routes>
      <Route path='/' element={<Navigate to={home} replace />} />

      <Route path='/login' element={<LoginPage />} />

      <Route
        path='/portal'
        element={<StaffPortalPage onLogout={handleLogout} />}
      />

      <Route
        path='/admin/*'
        element={
          <RoleGuard role='admin'>
            <AdminRoutes
              key={user?.id ?? "auth-admin"}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/creator/*'
        element={
          <RoleGuard role='creator'>
            <CreatorRoutes
              key={user?.id ?? "auth-creator"}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/reviewer/*'
        element={
          <RoleGuard role='reviewer'>
            <ReviewerRoutes
              key={user?.id ?? "auth-reviewer"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/approver/*'
        element={
          <RoleGuard role='approver'>
            <ApproverRoutes
              key={user?.id ?? "auth-approver"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/manager/*'
        element={
          <RoleGuard role='manager'>
            <ManagerRoutes
              key={user?.id ?? "auth-manager"}
              userName={user?.name}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

      <Route
        path='/partner/*'
        element={
          user && user.role !== "partner" ?
            <Navigate to={ROLE_HOME[user.role]} replace />
          : <PartnerRoutes />
        }
      />

      <Route path='*' element={<Navigate to={home} replace />} />
    </Routes>
  );
}
