import { useEffect, useId, useRef, useState } from "react";

import { Link, useLocation } from "react-router-dom";

import { ArrowRight, Bell, CheckCheck, X } from "lucide-react";

import type { NotificationFeed } from "../../context/NotificationContext";

import NotificationItem from "./NotificationItem";

import "../../styles/notification-scroll.css";

interface NotificationBellProps {
  feed: NotificationFeed;
}

export default function NotificationBell({ feed }: NotificationBellProps) {
  const [open, setOpen] = useState(false);

  const root = useRef<HTMLDivElement>(null);

  const trigger = useRef<HTMLButtonElement>(null);

  const panelId = useId();

  const { pathname, search } = useLocation();

  // Đếm thông báo chưa đọc
  const unread = feed.items.filter((item) => !item.read).length;

  // Hiển thị tối đa 6 thông báo mới nhất
  const recent = feed.items.slice(0, 6);

  // Đóng thông báo khi chuyển trang
  useEffect(() => {
    setOpen(false);
  }, [pathname, search]);

  // Đóng thông báo khi bấm ra ngoài
  useEffect(() => {
    if (!open) return;

    function onPointer(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !root.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }

    document.addEventListener("pointerdown", onPointer);

    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("pointerdown", onPointer);

      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className='portal-bell' ref={root}>
      {/* Chuông thông báo */}

      <button
        ref={trigger}
        type='button'
        className='portal-icon-button portal-bell-trigger'
        aria-label={`Thông báo: ${unread} chưa đọc`}
        title='Thông báo'
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((previous) => !previous)}>
        <Bell size={21} strokeWidth={1.8} />

        {unread > 0 && (
          <span className='portal-bell-count'>
            {unread > 99 ? "99+" : unread}
          </span>
        )}
      </button>

      {/* Bảng thông báo nhanh */}

      {open && (
        <section
          id={panelId}
          aria-label='Thông báo mới'
          className='portal-notification-popover'>
          {/* Tiêu đề cố định */}

          <div className='portal-popover-header'>
            <strong>Thông báo mới</strong>

            <span className='portal-unread-label'>{unread} chưa đọc</span>

            <button
              type='button'
              className='portal-popover-close'
              title='Đóng thông báo'
              aria-label='Đóng thông báo'
              onClick={() => {
                setOpen(false);
                trigger.current?.focus();
              }}>
              <X size={18} />
            </button>
          </div>

          {/* Công cụ đánh dấu đã đọc */}

          <div className='portal-popover-tools'>
            <button
              type='button'
              className='portal-notice-read-button'
              disabled={!unread}
              onClick={feed.markAllRead}>
              <CheckCheck size={16} />
              Đánh dấu đã đọc tất cả
            </button>
          </div>

          {/* Vùng danh sách có thanh cuộn */}

          <div
            className='portal-popover-list'
            tabIndex={0}
            role='region'
            aria-label='Danh sách thông báo mới'>
            {recent.map((item) => (
              <NotificationItem
                key={item.id}
                item={item}
                onRead={feed.markRead}
                onNavigate={() => setOpen(false)}
              />
            ))}

            {recent.length === 0 && (
              <p className='portal-notice-empty'>Bạn chưa có thông báo.</p>
            )}
          </div>

          {/* Chân bảng cố định */}

          <div className='portal-popover-footer'>
            <span>
              Hiển thị {recent.length}/{feed.items.length} tin mới nhất
            </span>

            <Link
              className='portal-view-all'
              to={feed.allTo}
              onClick={() => setOpen(false)}>
              Xem tất cả thông báo
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
