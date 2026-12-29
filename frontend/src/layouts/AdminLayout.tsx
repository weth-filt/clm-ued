import { Link, NavLink } from "react-router-dom";

import BaseLayout from "./BaseLayout";
import Header from "../components/layout/Header";

import "../styles/admin-portal.css";

export default function AdminLayout({ onLogout }: { onLogout?: () => void }) {
  return (
    <BaseLayout
      variant='admin'
      banner={
        <div className='ad-banner'>
          <Header variant='admin' home='/portal' />

          <div className='ad-identity'>
            <h2>Quản trị hệ thống</h2>
          </div>
        </div>
      }
      navigation={{
        homeTo: "/admin",
        accountName: "Quản trị hệ thống",
        onLogout,
        leadingAction: <Link to='/portal'>Trang cán bộ</Link>,
      }}
      subHeader={
        <div className='ad-subnav'>
          <nav className='ad-subnav-tabs' aria-label='Điều hướng phân hệ Quản trị'>
            <NavLink
              to='/admin/permissions'
              className={({ isActive }) =>
                `ad-tab-link ${isActive ? "active" : ""}`
              }>
              Phân quyền sử dụng CLM
            </NavLink>

            <NavLink
              to='/admin/users'
              className={({ isActive }) =>
                `ad-tab-link ${isActive ? "active" : ""}`
              }>
              Quản lý tài khoản
            </NavLink>

            <NavLink
              to='/admin'
              end
              className={({ isActive }) =>
                `ad-tab-link ${isActive ? "active" : ""}`
              }>
              Tổng quan &amp; Ban Giám hiệu
            </NavLink>

            <NavLink
              to='/admin/audit'
              className={({ isActive }) =>
                `ad-tab-link ${isActive ? "active" : ""}`
              }>
              Lịch sử cấp quyền
            </NavLink>
          </nav>
        </div>
      }
    />
  );
}
