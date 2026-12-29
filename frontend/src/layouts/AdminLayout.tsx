import { Link, NavLink } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../hooks/useAuth";

import "../styles/admin-portal.css";

export default function AdminLayout({ onLogout }: { onLogout?: () => void }) {
  const { user, isLocalHost } = useAuth();
  const { adminName, isLiveBackend } = useAdmin();

  const displayName = user?.name ?? adminName;

  return (
    <BaseLayout
      variant='admin'
      banner={
        <>
          <div className='ad-banner'>
            <Header variant='admin' home='/admin' />

            <div className='ad-identity'>
              <h2>Quản trị viên Hệ thống (Admin Trường)</h2>
              <p>
                Quản lý Kho tài khoản &amp; Phân quyền RBAC · {displayName}
              </p>
            </div>
          </div>

          <div className='ad-subnav'>
            <nav className='ad-subnav-tabs' aria-label='Điều hướng phân hệ Admin'>
              <NavLink
                to='/admin'
                end
                className={({ isActive }) =>
                  `ad-tab-link ${isActive ? "active" : ""}`
                }>
                Tổng quan &amp; BGH
              </NavLink>

              <NavLink
                to='/admin/users'
                className={({ isActive }) =>
                  `ad-tab-link ${isActive ? "active" : ""}`
                }>
                Quản lý tài khoản
              </NavLink>

              <NavLink
                to='/admin/permissions'
                className={({ isActive }) =>
                  `ad-tab-link ${isActive ? "active" : ""}`
                }>
                Phân quyền CLM
              </NavLink>

              <NavLink
                to='/admin/audit'
                className={({ isActive }) =>
                  `ad-tab-link ${isActive ? "active" : ""}`
                }>
                Lịch sử cấp quyền
              </NavLink>
            </nav>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                className={`ui-badge ${
                  isLiveBackend ? "ui-badge-green" : "ui-badge-yellow"
                }`}>
                {isLiveBackend ?
                  "Đồng bộ trực tiếp API (:4000 / :4001)"
                : "Chế độ Cloud Demo"}
              </span>

              {isLocalHost && (
                <a
                  href='http://localhost:8080'
                  target='_blank'
                  rel='noreferrer'
                  className='ui-button ui-button-secondary ui-button-sm'>
                  Cổng Trường (:8080) ↗
                </a>
              )}
            </div>
          </div>
        </>
      }
      navigation={{
        systemName: "PHÂN HỆ QUẢN TRỊ TÀI KHOẢN & PHÂN QUYỀN – CLM – UED",
        accountLabel: "Admin",
        homeTo: "/admin",
        accountName: displayName,
        onLogout,
        leadingAction: <Link to='/admin'>Trang chủ quản trị</Link>,
      }}
    />
  );
}
