import { Link } from "react-router-dom";
import { Check } from "lucide-react";

import StatusBadge from "../ui/StatusBadge";

import type { PortalNotice } from "../../context/NotificationContext";

function categoryTone(category: string) {
  if (category === "Yêu cầu chỉnh sửa") return "red";

  if (category === "Cảnh báo thời hạn" || category === "Ngoại lệ điều khoản")
    return "yellow";

  if (category === "Đã thẩm định") return "green";

  return "blue";
}

export default function NotificationItem({
  item,
  onRead,
  onNavigate,
}: {
  item: PortalNotice;
  onRead: (id: string) => void;
  onNavigate?: () => void;
}) {
  const content = (
    <>
      <div className='portal-notice-meta'>
        <StatusBadge tone={categoryTone(item.category)}>
          {item.category}
        </StatusBadge>

        <time>{item.date}</time>
      </div>

      <p className='portal-notice-message'>{item.message}</p>
    </>
  );

  return (
    <article
      className={
        "portal-notice-item" + (item.read ? "" : " portal-notice-unread")
      }>
      {item.to ?
        <Link
          className='portal-notice-link'
          to={item.to}
          onClick={() => {
            onRead(item.id);
            onNavigate?.();
          }}>
          {content}
        </Link>
      : <div className='portal-notice-link'>{content}</div>}

      <div className='portal-notice-actions'>
        <span className='portal-read-state'>
          {item.read ? "Đã đọc" : "Chưa đọc"}
        </span>

        {!item.read && (
          <button
            className='portal-notice-read-button'
            type='button'
            onClick={() => onRead(item.id)}>
            <Check size={15} />
            Đánh dấu đã đọc
          </button>
        )}
      </div>
    </article>
  );
}
