import {
  Navigate,
  Route,
  Routes,
} from "react-router-dom";

import { ApproverProvider } from
  "../context/ApproverContext";

import ApproverLayout from
  "../layouts/ApproverLayout";

import ApproverDashboardPage from
  "../pages/approver/ApproverDashboardPage";

import ApprovalQueuePage from
  "../pages/approver/ApprovalQueuePage";

import ApprovalDetailPage from
  "../pages/approver/ApprovalDetailPage";

import ApprovalHistoryPage from
  "../pages/approver/ApprovalHistoryPage";

import ApprovedContractDetailPage from
  "../pages/approver/ApprovedContractDetailPage";

import ApproverNotificationsPage from
  "../pages/approver/ApproverNotificationsPage";

export default function ApproverRoutes({
  userName,
  onLogout,
}: {
  userName?: string;
  onLogout?: () => void;
}) {
  return (
    <ApproverProvider userName={userName}>
      <Routes>
        <Route
          element={
            <ApproverLayout onLogout={onLogout} />
          }
        >
          {/* 3.1 - Trang chủ */}
          <Route
            index
            element={<ApproverDashboardPage />}
          />

          {/* 3.2 - Chờ phê duyệt */}
          <Route
            path="pending"
            element={<ApprovalQueuePage />}
          />

          {/* 3.3 - Chi tiết phê duyệt */}
          <Route
            path="detail/:id"
            element={<ApprovalDetailPage />}
          />

          {/* 3.4 - Lịch sử phê duyệt */}
          <Route
            path="history"
            element={<ApprovalHistoryPage />}
          />

          {/* 3.5 - Chi tiết lịch sử */}
          <Route
            path="history/:id"
            element={<ApprovedContractDetailPage />}
          />

          {/* 3.6 - Thông báo */}
          <Route
            path="notifications"
            element={<ApproverNotificationsPage />}
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/approver"
                replace
              />
            }
          />
        </Route>
      </Routes>
    </ApproverProvider>
  );
}