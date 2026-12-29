import { Link, useNavigate } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";

import { useAuth } from "../hooks/useAuth";
import { usePartner } from "../context/PartnerContext";

import "../styles/partner-workflow.css";

const systemName = "HỆ THỐNG DÀNH CHO ĐỐI TÁC – CLM – UED";

export default function PartnerLayout() {
  const { contract, logout } = usePartner();
  const { user, clearSession } = useAuth();

  const navigate = useNavigate();

  function handlePartnerExit() {
    logout();
    clearSession();
    navigate("/login", { replace: true });
  }

  return (
    <BaseLayout
      variant='partner'
      banner={
        <div className='pt-banner'>
          <Header variant='partner' home='/partner' />

          <div className='pt-identity'>
            <h2>Cổng thông tin Đối tác</h2>

            <p>
              {contract?.info.organization ??
                user?.name ??
                "Xác thực truy cập hợp đồng"}
            </p>
          </div>
        </div>
      }
      navigation={
        contract ?
          {
            systemName,
            accountLabel: "Đối tác",
            homeTo: "/partner/contracts",

            accountName: contract.info.representative,

            leadingAction: (
              <Link to='/partner/contracts'>Hợp đồng được chia sẻ</Link>
            ),

            onLogout: handlePartnerExit,
          }
        : {
            systemName,
            homeTo: "/partner/verify",
            accountLabel: user ? "Đối tác" : undefined,
            accountName: user?.name,
            leadingAction: (
              <button type='button' onClick={handlePartnerExit}>
                ← Cổng đăng nhập chung
              </button>
            ),
            onLogout: user ? handlePartnerExit : undefined,
          }
      }
    />
  );
}
