import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import {
  ReviewerProvider,
} from "../context/ReviewerContext";

import ReviewerLayout from
  "../layouts/ReviewerLayout";

import ReviewerHome from
  "../pages/reviewer/ReviewerHome";

import PendingContracts from
  "../pages/reviewer/PendingContracts";

import ReviewDetail from
  "../pages/reviewer/ReviewDetail";

import ExceptionRequests from
  "../pages/reviewer/ExceptionRequests";

import ExceptionDetail from
  "../pages/reviewer/ExceptionDetail";

import ReviewHistory from
  "../pages/reviewer/ReviewHistory";

import VersionComparison from
  "../pages/reviewer/VersionComparison";

import ReviewerNotifications from
  "../pages/reviewer/ReviewerNotifications";

interface ReviewerRoutesProps {
  userName?: string;
  onLogout?: () => void;
}

export default function ReviewerRoutes({
  userName = "ThS. Trần Văn Minh",
  onLogout,
}: ReviewerRoutesProps) {
  return (
    <ReviewerProvider userName={userName}>
      <Routes>
        <Route
          element={
            <ReviewerLayout
              {...(onLogout ? { onLogout } : {})}
            />
          }
        >
          {/* 2.1 - Trang chủ */}
          <Route
            index
            element={<ReviewerHome />}
          />

          {/* 2.2 - Chờ thẩm định */}
          <Route
            path="pending"
            element={<PendingContracts />}
          />

          {/* 2.3 - Chi tiết và nhận xét */}
          <Route
            path="detail/:id"
            element={<ReviewDetail />}
          />

          {/* 2.4 - Yêu cầu thay đổi điều khoản */}
          <Route
            path="exceptions"
            element={<ExceptionRequests />}
          />

          {/* 2.5 - Chi tiết thẩm định ngoại lệ */}
          <Route
            path="exceptions/:id"
            element={<ExceptionDetail />}
          />

          {/* 2.6 - Hồ sơ đã thẩm định */}
          <Route
            path="history"
            element={<ReviewHistory />}
          />

          {/* 2.7 - So sánh phiên bản */}
          <Route
            path="compare/:id"
            element={<VersionComparison />}
          />

          {/* 2.8 - Thông báo */}
          <Route
            path="notifications"
            element={<ReviewerNotifications />}
          />

          <Route
            path="*"
            element={
              <Navigate
                to="/reviewer"
                replace
              />
            }
          />
        </Route>
      </Routes>
    </ReviewerProvider>
  );
}