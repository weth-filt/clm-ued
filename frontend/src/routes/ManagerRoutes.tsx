import { Navigate, Route, Routes } from "react-router-dom";

import { ManagerProvider } from "../context/ManagerContext";

import ManagerLayout from "../layouts/ManagerLayout";

import ManagerDashboardPage from "../pages/manager/ManagerDashboardPage";
import TemplateListPage from "../pages/manager/TemplateListPage";
import TemplateConfigPage from "../pages/manager/TemplateConfigPage";
import WorkflowConfigPage from "../pages/manager/WorkflowConfigPage";
import TemplateVersionPage from "../pages/manager/TemplateVersionPage";
import ClauseLibraryPage from "../pages/manager/ClauseLibraryPage";
import ReminderConfigPage from "../pages/manager/ReminderConfigPage";
import OperationReportPage from "../pages/manager/OperationReportPage";
import SystemAuditPage from "../pages/manager/SystemAuditPage";
import AuditDetailPage from "../pages/manager/AuditDetailPage";

import NotificationsPage from "../pages/shared/NotificationsPage";

interface ManagerRoutesProps {
  userName?: string;
  onLogout?: () => void;
}

export default function ManagerRoutes({
  userName,
  onLogout,
}: ManagerRoutesProps) {
  return (
    <ManagerProvider userName={userName}>
      <Routes>
        <Route element={<ManagerLayout onLogout={onLogout} />}>
          <Route index element={<ManagerDashboardPage />} />

          <Route path='templates' element={<TemplateListPage />} />

          <Route path='templates/:id' element={<TemplateConfigPage />} />

          <Route path='workflow' element={<WorkflowConfigPage />} />

          <Route path='versions' element={<TemplateVersionPage />} />

          <Route path='versions/:id' element={<TemplateVersionPage />} />

          <Route path='clauses' element={<ClauseLibraryPage />} />

          <Route path='reminders' element={<ReminderConfigPage />} />

          <Route path='reports' element={<OperationReportPage />} />

          <Route path='audit' element={<SystemAuditPage />} />

          <Route path='audit/:id' element={<AuditDetailPage />} />

          {/* Trung tâm thông báo */}

          <Route path='notifications' element={<NotificationsPage />} />

          <Route path='*' element={<Navigate to='/manager' replace />} />
        </Route>
      </Routes>
    </ManagerProvider>
  );
}
