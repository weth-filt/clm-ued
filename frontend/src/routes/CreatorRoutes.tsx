import { Navigate, Route, Routes } from "react-router-dom";

import CreatorLayout from "../layouts/CreatorLayout";
import { CreatorDemoProvider } from "../context/CreatorDemoContext";

import CreatorDashboardPage from "../pages/creator/CreatorDashboardPage";
import SelectTemplatePage from "../pages/creator/SelectTemplatePage";
import CreateContractPage from "../pages/creator/CreateContractPage";
import EditContractPage from "../pages/creator/EditContractPage";
import CreatorContractListPage from "../pages/creator/CreatorContractListPage";
import ContractDetailPage from "../pages/creator/ContractDetailPage";
import RevisionListPage from "../pages/creator/RevisionListPage";
import PartnerInvitationPage from "../pages/creator/PartnerInvitationPage";
import CreatorExceptionPage from "../pages/creator/CreatorExceptionPage";
import ObligationsPage from "../pages/creator/ObligationsPage";
import PartnerTemplatePage from "../pages/creator/PartnerTemplatePage";
import ContractPdfPage from "../pages/creator/ContractPdfPage";
import CreatorNotificationsPage from "../pages/creator/CreatorNotificationsPage";

import "../styles/creator-workflow.css";

interface CreatorRoutesProps {
  onLogout?: () => void;
}

export default function CreatorRoutes({
  onLogout,
}: CreatorRoutesProps) {
  return (
    <CreatorDemoProvider>
      <Routes>
        <Route
          element={<CreatorLayout onLogout={onLogout} />}
        >
          {/* 1.1 - Trang chủ */}
          <Route
            index
            element={<CreatorDashboardPage />}
          />

          {/* 1.2 - Chọn mẫu hợp đồng */}
          <Route
            path="templates"
            element={<SelectTemplatePage />}
          />

          {/* 1.3 - Soạn thảo hợp đồng */}
          <Route
            path="contracts/new"
            element={<CreateContractPage />}
          />

          {/* Chỉnh sửa hợp đồng */}
          <Route
            path="contracts/:id/edit"
            element={<EditContractPage />}
          />

          {/* 1.4 - Danh sách hợp đồng */}
          <Route
            path="contracts"
            element={<CreatorContractListPage />}
          />

          {/* 1.5 - Chi tiết hợp đồng */}
          <Route
            path="contracts/:id"
            element={<ContractDetailPage />}
          />

          {/* 1.6 - Hồ sơ cần chỉnh sửa */}
          <Route
            path="revisions"
            element={<RevisionListPage />}
          />

          {/* 1.7 - Mời đối tác bổ sung */}
          <Route
            path="contracts/:id/invite"
            element={<PartnerInvitationPage />}
          />

          {/* 1.8 - Yêu cầu thay đổi điều khoản */}
          <Route
            path="exceptions"
            element={<CreatorExceptionPage />}
          />

          {/* 1.9 - Theo dõi thời hạn */}
          <Route
            path="obligations"
            element={<ObligationsPage />}
          />

          {/* 1.10 - Sử dụng mẫu đối tác */}
          <Route
            path="partner-template"
            element={<PartnerTemplatePage />}
          />

          {/* 1.11 - Xem và tải PDF */}
          <Route
            path="contracts/:id/pdf"
            element={<ContractPdfPage />}
          />

          {/* 1.12 - Thông báo */}
          <Route
            path="notifications"
            element={<CreatorNotificationsPage />}
          />

          {/* Đường dẫn không tồn tại */}
          <Route
            path="*"
            element={<Navigate to="/creator" replace />}
          />
        </Route>
      </Routes>
    </CreatorDemoProvider>
  );
}