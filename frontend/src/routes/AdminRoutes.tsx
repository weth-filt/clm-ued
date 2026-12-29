import { Navigate, Route, Routes } from "react-router-dom";

import { AdminProvider } from "../context/AdminContext";
import AdminLayout from "../layouts/AdminLayout";
import AdminOverviewPage from "../pages/admin/AdminOverviewPage";
import AdminUsersPage from "../pages/admin/AdminUsersPage";
import AdminPermissionsPage from "../pages/admin/AdminPermissionsPage";
import AdminAccountAuditPage from "../pages/admin/AdminAccountAuditPage";

export default function AdminRoutes({ onLogout }: { onLogout?: () => void }) {
  return (
    <AdminProvider>
      <Routes>
        <Route element={<AdminLayout onLogout={onLogout} />}>
          <Route index element={<AdminOverviewPage />} />
          <Route path='users' element={<AdminUsersPage />} />
          <Route path='permissions' element={<AdminPermissionsPage />} />
          <Route path='audit' element={<AdminAccountAuditPage />} />
          <Route path='*' element={<Navigate to='/admin' replace />} />
        </Route>
      </Routes>
    </AdminProvider>
  );
}
