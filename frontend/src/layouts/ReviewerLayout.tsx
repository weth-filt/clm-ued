import { Link } from "react-router-dom";

import Header from "../components/layout/Header";
import BaseLayout from "./BaseLayout";

import { useReviewer } from "../context/ReviewerContext";

import { useReviewerNotifications } from "../hooks/useNotifications";

import "../styles/reviewer-base.css";
import "../styles/reviewer-workflow.css";

export default function ReviewerLayout({
  onLogout,
}: {
  onLogout?: () => void;
}) {
  const { userName } = useReviewer();

  const notifications = useReviewerNotifications();

  return (
    <BaseLayout
      variant='reviewer'
      notifications={notifications}
      banner={
        <div className='rv-header-top'>
          <Header variant='reviewer' home='/reviewer' />

          <div className='rv-account'>
            <h2>Người thẩm định</h2>

            <p>Phòng Kế hoạch – Tài chính &amp; Pháp chế</p>

            <span>{userName}</span>
          </div>
        </div>
      }
      navigation={{
        homeTo: "/reviewer",
        accountName: userName,
        onLogout,

        leadingAction: <Link to='/reviewer'>Trang chủ chức năng</Link>,
      }}
    />
  );
}
