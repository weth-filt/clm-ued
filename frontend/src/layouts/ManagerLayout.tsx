import { Link } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";

import { useManager } from "../context/ManagerContext";

import useManagerNotifications from "../hooks/useManagerNotifications";

import "../styles/manager-workflow.css";

interface ManagerLayoutProps {
  onLogout?: () => void;
}

export default function ManagerLayout({ onLogout }: ManagerLayoutProps) {
  const { userName } = useManager();

  const notifications = useManagerNotifications();

  return (
    <BaseLayout
      variant='manager'
      notifications={notifications}
      banner={
        <div className='mg-banner'>
          <Header variant='manager' home='/manager' />

          <div className='mg-identity'>
            <h2>Người quản lý hệ thống</h2>

            <p>Vận hành nghiệp vụ CLM · {userName}</p>
          </div>
        </div>
      }
      navigation={{
        homeTo: "/manager",
        accountName: userName,
        onLogout,
        leadingAction: <Link to='/manager'>Trang chủ chức năng</Link>,
      }}
    />
  );
}
