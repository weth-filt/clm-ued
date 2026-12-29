import { Navigate, Outlet, Route, Routes, useParams } from "react-router-dom";

import PartnerLayout from "../layouts/PartnerLayout";

import { PartnerProvider, usePartner } from "../context/PartnerContext";

import PartnerVerifyPage from "../pages/partner/PartnerVerifyPage";
import SharedContractsPage from "../pages/partner/SharedContractsPage";
import SharedContractDetailPage from "../pages/partner/SharedContractDetailPage";
import PartnerContractPage from "../pages/partner/PartnerContractPage";
import PartnerExceptionHistoryPage from "../pages/partner/PartnerExceptionHistoryPage";
import PartnerSubmissionSuccessPage from "../pages/partner/PartnerSubmissionSuccessPage";
import PartnerInvitationStatusPage from "../pages/partner/PartnerInvitationStatusPage";

function PartnerGuard() {
  const { access } = usePartner();

  if (access !== "active") {
    return (
      <Navigate
        to={
          access === "unavailable" ?
            "/partner/access-status"
          : "/partner/verify"
        }
        replace
      />
    );
  }

  return <Outlet />;
}

function ContractGuard() {
  const { id } = useParams();

  const { contract } = usePartner();

  if (contract?.id !== id) {
    return <Navigate to='/partner/access-status' replace />;
  }

  return <Outlet />;
}

export default function PartnerRoutes() {
  return (
    <PartnerProvider>
      <Routes>
        <Route element={<PartnerLayout />}>
          <Route index element={<Navigate to='verify' replace />} />

          <Route path='verify' element={<PartnerVerifyPage />} />

          <Route
            path='access-status'
            element={<PartnerInvitationStatusPage />}
          />

          <Route element={<PartnerGuard />}>
            <Route path='contracts' element={<SharedContractsPage />} />

            <Route path='contracts/:id' element={<ContractGuard />}>
              <Route index element={<SharedContractDetailPage />} />

              <Route path='edit' element={<PartnerContractPage />} />

              <Route path='history' element={<PartnerExceptionHistoryPage />} />

              <Route
                path='success'
                element={<PartnerSubmissionSuccessPage />}
              />
            </Route>
          </Route>

          <Route path='*' element={<Navigate to='/partner' replace />} />
        </Route>
      </Routes>
    </PartnerProvider>
  );
}
