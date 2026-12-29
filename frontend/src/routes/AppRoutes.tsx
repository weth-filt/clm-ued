import { Navigate, Route, Routes, useNavigate } from "react-router-dom";

import AdminRoutes from "./AdminRoutes";
import CreatorRoutes from "./CreatorRoutes";
import ReviewerRoutes from "./ReviewerRoutes";
import ApproverRoutes from "./ApproverRoutes";
import ManagerRoutes from "./ManagerRoutes";
import PartnerRoutes from "./PartnerRoutes";

import RoleGuard from "./RoleGuard";
import LoginPage from "../pages/auth/LoginPage";

import { useAuth } from "../hooks/useAuth";
import { ROLE_HOME } from "../constants/roles";

export default function AppRoutes() {
  const { user, clearSession } = useAuth();
  const navigate = useNavigate();

  const home = user ? ROLE_HOME[user.role] : "/login";

  function handleLogout() {
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <Routes>
      <Route path='/' element={<Navigate to={home} replace />} />

      <Route path='/login' element={<LoginPage />} />

      <Route
        path='/admin/*'
        element={
          <RoleGuard role='admin' allowDemo>
            <AdminRoutes
              key={user?.id ?? "demo-admin"}
              onLogout={handleLogout}
            />
          </RoleGuard>
        }
      />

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
