import { Link } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";

import { useApprover } from "../context/ApproverContext";

import { useApproverNotifications } from "../hooks/useNotifications";

import "../styles/approver-workflow.css";

export default function ApproverLayout({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const { userName } = useApprover();

  const notifications = useApproverNotifications();

  return (
    <BaseLayout
      variant='approver'
      notifications={notifications}
      banner={
        <div className='ap-banner'>
          <Header variant='approver' home='/approver' />

          <div className='ap-identity'>
            <h2>Người duyệt hợp đồng</h2>

            <p>Ban Giám hiệu · {userName}</p>
          </div>
        </div>
      }
      navigation={{
        homeTo: "/approver",
        accountName: userName,
        onLogout,

        leadingAction: <Link to='/approver'>Trang chủ chức năng</Link>,
      }}
    />
  );
}
