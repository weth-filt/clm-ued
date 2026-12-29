import { Link, useNavigate } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";

import { usePartner } from "../context/PartnerContext";

import "../styles/partner-workflow.css";

const systemName = "HỆ THỐNG DÀNH CHO ĐỐI TÁC – CLM – UED";

export default function PartnerLayout() {
  const { contract, logout } = usePartner();

  const navigate = useNavigate();

  return (
    <BaseLayout
      variant='partner'
      banner={
        <div className='pt-banner'>
          <Header variant='partner' home='/partner' />

          <div className='pt-identity'>
            <h2>Cổng thông tin Đối tác</h2>

            <p>{contract?.info.organization ?? "Xác thực truy cập hợp đồng"}</p>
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

            onLogout: () => {
              logout();

              navigate("/partner/verify", {
                replace: true,
              });
            },
          }
        : {
            systemName,
            homeTo: "/partner/verify",
          }
      }
    />
  );
}
