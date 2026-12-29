import { Link } from "react-router-dom";

import logo from "../../assets/logos/logo.jpg";

interface HeaderProps {
  variant?: "creator" | "reviewer" | "approver" | "manager" | "partner" | "admin";

  home: string;
}

export default function Header({ variant = "creator", home }: HeaderProps) {
  const prefix = {
    creator: "creator",
    reviewer: "rv",
    approver: "ap",
    manager: "mg",
    partner: "pt",
    admin: "ad",
  }[variant];

  return (
    <Link
      to={home}
      className={`${prefix}-brand`}
      style={{
        color: "white",
        textDecoration: "none",
      }}>
      <img
        src={logo}
        alt='Logo Trường Đại học Sư phạm'
        className={`${prefix}-logo portal-site-logo`}
      />

      <div className={`${prefix}-brand-text`}>
        <span>ĐẠI HỌC ĐÀ NẴNG</span>

        <strong>TRƯỜNG ĐẠI HỌC SƯ PHẠM</strong>

        <small>HỆ THỐNG TÍCH HỢP THÔNG TIN</small>
      </div>
    </Link>
  );
}
