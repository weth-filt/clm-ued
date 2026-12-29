import type { ReactNode } from "react";

import { Link } from "react-router-dom";

import { ChevronDown, ChevronUp, Home, LogOut } from "lucide-react";

import { usePortalNotifications } from "../../context/NotificationContext";

import NotificationBell from "../notifications/NotificationBell";

import "../../styles/portal-common.css";
import "../../styles/portal-enhancements.css";

export interface PortalNavigationProps {
  homeTo: string;
  accountName?: string;
  systemName?: string;
  accountLabel?: string;
  leadingAction?: ReactNode;
  onLogout?: () => void;

  bannerExpanded?: boolean;
  bannerId?: string;
  onToggleBanner?: () => void;
}

export default function PortalNavigation({
  homeTo,
  accountName,
  leadingAction,
  onLogout,

  systemName = "HỆ THỐNG QUẢN LÝ VÒNG ĐỜI HỢP ĐỒNG SỐ CLM – UED",

  accountLabel = "Tài khoản",

  bannerExpanded = true,
  bannerId,
  onToggleBanner,
}: PortalNavigationProps) {
  const feed = usePortalNotifications();

  return (
    <nav className='portal-navigation' aria-label='Điều hướng hệ thống'>
      <strong className='portal-system-name'>{systemName}</strong>

      <div className='portal-nav-actions'>
        {leadingAction}

        {leadingAction && accountName && (
          <span className='portal-nav-divider'>|</span>
        )}

        {accountName && (
          <span>
            {accountLabel}: {accountName}
          </span>
        )}

        {/* Chuông thông báo */}

        {feed && accountName && <NotificationBell feed={feed} />}

        {/* Ẩn hiện banner */}

        {onToggleBanner && (
          <button
            type='button'
            className='portal-icon-button'
            title={bannerExpanded ? "Ẩn banner" : "Hiện banner"}
            aria-label={bannerExpanded ? "Ẩn banner" : "Hiện banner"}
            aria-expanded={bannerExpanded}
            aria-controls={bannerId}
            onClick={onToggleBanner}>
            {bannerExpanded ?
              <ChevronUp size={21} />
            : <ChevronDown size={21} />}
          </button>
        )}

        {accountName && (
          <>
            <Link
              to={homeTo}
              title='Trang chủ'
              aria-label='Trang chủ'
              className='portal-icon-button'>
              <Home size={21} strokeWidth={1.8} />
            </Link>

            <button
              type='button'
              title='Đăng xuất'
              aria-label='Đăng xuất'
              className='portal-icon-button'
              onClick={() =>
                onLogout ? onLogout() : (
                  alert("Chưa kết nối chức năng đăng xuất.")
                )
              }>
              <LogOut size={21} strokeWidth={1.8} />
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
