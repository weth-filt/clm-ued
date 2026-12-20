import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ClmProvider, useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { UserRole } from '@/types/clm';
import { AppShell } from '@/components/layout/AppShell';
import { LoginPage } from '@/pages/LoginPage';
import { SchoolPortalPage } from '@/pages/SchoolPortalPage';
import { ArchitectureBlueprintPage } from '@/pages/ArchitectureBlueprintPage';
import { CreatorDashboardPage } from '@/pages/CreatorDashboardPage';
import { ContractsListPage } from '@/pages/ContractsListPage';
import { CreateContractPage } from '@/pages/CreateContractPage';
import { ContractDetailPage } from '@/pages/ContractDetailPage';
import { ObligationsPage } from '@/pages/ObligationsPage';
import { ReviewQueuePage } from '@/pages/ReviewQueuePage';
import { ReviewDetailPage } from '@/pages/ReviewDetailPage';
import { ApprovalQueuePage } from '@/pages/ApprovalQueuePage';
import { ApprovalDetailPage } from '@/pages/ApprovalDetailPage';
import { ReportsPage } from '@/pages/ReportsPage';
import { AdminOverviewPage } from '@/pages/admin/AdminOverviewPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdminTemplatesPage } from '@/pages/admin/AdminTemplatesPage';
import { AdminMatrixPage } from '@/pages/admin/AdminMatrixPage';
import { AdminAuditLogPage } from '@/pages/admin/AdminAuditLogPage';
import { PartnerVerifyPage } from '@/pages/partner/PartnerVerifyPage';
import { PartnerContractPage } from '@/pages/partner/PartnerContractPage';

function RoleGuard({
  allowed,
  children,
}: {
  allowed: UserRole[];
  children: React.ReactNode;
}) {
  const { currentRole, roleLocked } = useClm();
  if (!allowed.includes(currentRole)) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-red-200 bg-surface p-8 text-center shadow-sm dark:border-red-900">
        <p className="text-xs font-bold tracking-wider text-red-600 uppercase">403 • Không đủ thẩm quyền</p>
        <h2 className="mt-2 text-lg font-bold text-ink">Chức năng bị khóa theo vai trò được phân công</h2>
        <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
          Tài khoản của bạn đang ở vai trò <strong>{ROLE_META[currentRole].label}</strong>
          {roleLocked ? ' (đã khóa bởi Admin Trường)' : ''} nên không thể truy cập phân hệ của vai trò khác.
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <a
            href={ROLE_META[currentRole].defaultRoute}
            className="inline-flex items-center rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90"
          >
            Về không gian làm việc của tôi
          </a>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

function AppRoutes() {
  const { isAuthenticated, currentRole, hydrating, roleLocked } = useClm();
  const hasSsoToken =
    typeof window !== 'undefined' &&
    (new URLSearchParams(window.location.search).has('sso_token') ||
      new URLSearchParams(window.location.search).has('sso_staff'));

  if (hydrating && hasSsoToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-ink">
        <div className="rounded-xl border border-line bg-surface px-6 py-4 text-sm font-medium shadow-sm">
          Đang xác thực phiên SSO từ Cổng LMS (PHP)...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/school-portal" element={<SchoolPortalPage />} />
        <Route path="/architecture" element={<ArchitectureBlueprintPage />} />
        <Route path="/so-do" element={<ArchitectureBlueprintPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/school-portal" element={<SchoolPortalPage />} />
      <Route path="/architecture" element={<ArchitectureBlueprintPage />} />
      <Route path="/so-do" element={<ArchitectureBlueprintPage />} />
      <Route
        path="/*"
        element={
          <AppShell>
            <Routes>
              {/* Default role landing */}
              <Route path="/" element={<Navigate to={ROLE_META[currentRole].defaultRoute} replace />} />

              {/* Role 1: Creator */}
              <Route
                path="/dashboard"
                element={
                  <RoleGuard allowed={['creator']}>
                    <CreatorDashboardPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/contracts"
                element={
                  <RoleGuard allowed={['creator', 'reviewer', 'approver']}>
                    <ContractsListPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/contracts/new"
                element={
                  <RoleGuard allowed={['creator']}>
                    <CreateContractPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/contracts/:id"
                element={
                  <RoleGuard allowed={['creator', 'reviewer', 'approver']}>
                    <ContractDetailPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/obligations"
                element={
                  <RoleGuard allowed={['creator', 'reviewer', 'approver']}>
                    <ObligationsPage />
                  </RoleGuard>
                }
              />

              {/* Role 2: Reviewer */}
              <Route
                path="/review/queue"
                element={
                  <RoleGuard allowed={['reviewer']}>
                    <ReviewQueuePage />
                  </RoleGuard>
                }
              />
              <Route
                path="/review/:id"
                element={
                  <RoleGuard allowed={['reviewer']}>
                    <ReviewDetailPage />
                  </RoleGuard>
                }
              />

              {/* Role 3: Approver */}
              <Route
                path="/approvals"
                element={
                  <RoleGuard allowed={['approver']}>
                    <ApprovalQueuePage />
                  </RoleGuard>
                }
              />
              <Route
                path="/approvals/:id"
                element={
                  <RoleGuard allowed={['approver']}>
                    <ApprovalDetailPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/reports"
                element={
                  <RoleGuard allowed={['approver']}>
                    <ReportsPage />
                  </RoleGuard>
                }
              />

              {/* Role 4: Admin / CNTT */}
              <Route
                path="/admin/overview"
                element={
                  <RoleGuard allowed={['admin']}>
                    <AdminOverviewPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/users"
                element={
                  <RoleGuard allowed={['admin']}>
                    <AdminUsersPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/templates"
                element={
                  <RoleGuard allowed={['admin']}>
                    <AdminTemplatesPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/approval-matrix"
                element={
                  <RoleGuard allowed={['admin']}>
                    <AdminMatrixPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/admin/audit-logs"
                element={
                  <RoleGuard allowed={['admin']}>
                    <AdminAuditLogPage />
                  </RoleGuard>
                }
              />

              {/* Role 5: External Partner Portal */}
              <Route
                path="/partner/verify"
                element={
                  <RoleGuard allowed={roleLocked ? ['partner'] : ['partner', 'creator']}>
                    <PartnerVerifyPage />
                  </RoleGuard>
                }
              />
              <Route
                path="/partner/contract/:token"
                element={
                  <RoleGuard allowed={roleLocked ? ['partner'] : ['partner', 'creator']}>
                    <PartnerContractPage />
                  </RoleGuard>
                }
              />

              {/* Fallback */}
              <Route path="*" element={<Navigate to={ROLE_META[currentRole].defaultRoute} replace />} />
            </Routes>
          </AppShell>
        }
      />
    </Routes>
  );
}

export function App() {
  return (
    <ClmProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </ClmProvider>
  );
}

export default App;
