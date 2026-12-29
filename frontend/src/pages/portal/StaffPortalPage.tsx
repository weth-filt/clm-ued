import { Link, Navigate } from "react-router-dom";
import { FileCheck2 } from "lucide-react";

import logo from "../../assets/logos/logo.jpg";
import PortalNavigation from "../../components/layout/PortalNavigation";
import { ROLE_HOME, type UserRole } from "../../constants/roles";
import { useAuth } from "../../hooks/useAuth";

import "../../styles/staff-portal.css";

interface RolePortalMeta {
  bannerHeading: string;
  accountDisplay: string;
  groupBadge: string;
  tileSubtitle: string;
  targetPath: string;
}

const PORTAL_META_BY_ROLE: Record<Exclude<UserRole, "partner">, RolePortalMeta> = {
  admin: {
    bannerHeading: "Quản trị hệ thống",
    accountDisplay: "Quản trị hệ thống",
    groupBadge: "Quản lý",
    tileSubtitle: "Phân quyền sử dụng CLM",
    targetPath: "/admin/permissions",
  },
  creator: {
    bannerHeading: "Cán bộ · Giảng viên",
    accountDisplay: "Người tạo hợp đồng",
    groupBadge: "Nghiệp vụ",
    tileSubtitle: "Khởi tạo & Quản lý hợp đồng",
    targetPath: ROLE_HOME.creator,
  },
  reviewer: {
    bannerHeading: "Thẩm định hợp đồng",
    accountDisplay: "Người thẩm định",
    groupBadge: "Thẩm định",
    tileSubtitle: "Thẩm định hồ sơ hợp đồng",
    targetPath: ROLE_HOME.reviewer,
  },
  approver: {
    bannerHeading: "Ban Giám hiệu",
    accountDisplay: "Người duyệt hợp đồng",
    groupBadge: "Lãnh đạo",
    tileSubtitle: "Phê duyệt hợp đồng",
    targetPath: ROLE_HOME.approver,
  },
  manager: {
    bannerHeading: "Quản lý nghiệp vụ",
    accountDisplay: "Người quản lý hệ thống",
    groupBadge: "Quản lý",
    tileSubtitle: "Cấu hình & Vận hành CLM",
    targetPath: ROLE_HOME.manager,
  },
};

export default function StaffPortalPage({
  onLogout,
}: {
  onLogout: () => void;
}) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to='/login' replace />;
  }

  if (user.role === "partner") {
    return <Navigate to='/partner' replace />;
  }

  const meta = PORTAL_META_BY_ROLE[user.role];
  const displayAccount =
    user.role === "admin" ? "Quản trị hệ thống" : user.name;

  return (
    <div className='ued-staff-portal'>
      <header>
        <div className='ued-staff-banner'>
          <Link to='/portal' className='ued-staff-brand'>
            <img
              src={logo}
              alt='Logo Trường Đại học Sư phạm – Đại học Đà Nẵng'
              className='ued-staff-logo'
            />
            <div className='ued-staff-brand-text'>
              <span>ĐẠI HỌC ĐÀ NẴNG</span>
              <strong>TRƯỜNG ĐẠI HỌC SƯ PHẠM</strong>
              <small>HỆ THỐNG TÍCH HỢP THÔNG TIN</small>
            </div>
          </Link>

          <h2 className='ued-staff-role-heading'>{meta.bannerHeading}</h2>
        </div>

        <PortalNavigation
          homeTo='/portal'
          accountName={displayAccount}
          onLogout={onLogout}
          leadingAction={<Link to='/portal'>Trang cán bộ</Link>}
        />

        <div className='ued-staff-substrip'>Cổng thông tin cán bộ</div>
      </header>

      <main className='ued-staff-main'>
        <div className='ued-staff-welcome'>
          <h1>Chào mừng, {displayAccount}</h1>
          <p>Chọn chức năng để bắt đầu công việc.</p>
        </div>

        <div className='ued-staff-category-bar'>
          <span className='ued-staff-cat-pill'>{meta.groupBadge}</span>
          <span className='ued-staff-cat-label'>Cán bộ · Giảng viên</span>
        </div>

        <div className='ued-staff-tiles'>
          <Link to={meta.targetPath} className='ued-app-tile'>
            <div className='ued-app-icon-badge' aria-hidden='true'>
              <FileCheck2 size={30} strokeWidth={2.1} />
              <strong>CLM</strong>
            </div>
            <span className='ued-app-tile-title'>CLM</span>
            <span className='ued-app-tile-sub'>{meta.tileSubtitle}</span>
          </Link>
        </div>
      </main>

      <div className='ued-staff-note-strip'>
        Chức năng hiển thị theo quyền của tài khoản. Dữ liệu hợp đồng CLM được
        giới hạn theo đơn vị và phạm vi vai trò được cấp.
      </div>

      <footer className='ued-staff-footer'>
        <span>
          Chương trình chạy tốt trên trình duyệt Chrome / Edge / Firefox, độ
          phân giải màn hình 1024x768 trở lên
        </span>
        <span>
          Trường Đại học Sư phạm – Đại học Đà Nẵng · Hệ thống tích hợp thông tin
        </span>
      </footer>
    </div>
  );
}
