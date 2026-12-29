import { useState } from "react";

import { CheckCheck } from "lucide-react";

import { usePortalNotifications } from "../../context/NotificationContext";

import BackBar from "../../components/navigation/BackBar";
import Button from "../../components/ui/Button";
import FilterBar from "../../components/ui/FilterBar";
import { EmptyState } from "../../components/ui/States";

import NotificationItem from "../../components/notifications/NotificationItem";

import "../../styles/notification-scroll.css";

export default function NotificationsPage() {
  const feed = usePortalNotifications();

  const [filters, setFilters] = useState<Record<string, string>>({});

  if (!feed) {
    return (
      <EmptyState
        variant='shared'
        message='Không có nguồn thông báo cho vai trò này.'
      />
    );
  }

  // Đếm thông báo chưa đọc

  const unread = feed.items.filter((item) => !item.read).length;

  // Các nhóm thông báo của vai trò hiện tại

  const categories = [...new Set(feed.items.map((item) => item.category))];

  // Lọc thông báo

  const rows = feed.items.filter((item) => {
    const matchStatus =
      !filters.status || (filters.status === "unread" ? !item.read : item.read);

    const matchCategory =
      !filters.category || item.category === filters.category;

    const matchSearch = (item.message + " " + item.category)
      .toLowerCase()
      .includes((filters.search ?? "").trim().toLowerCase());

    return matchStatus && matchCategory && matchSearch;
  });

  return (
    <section className='portal-notifications-page'>
      {/* Thanh chức năng */}

      <BackBar to={feed.homeTo} variant='shared'>
        <Button disabled={!unread} onClick={feed.markAllRead}>
          <CheckCheck size={18} />
          Đánh dấu đã đọc tất cả
        </Button>
      </BackBar>

      {/* Tiêu đề */}

      <h1 className='portal-notifications-heading'>
        Trung tâm thông báo
        <span>{unread} chưa đọc</span>
      </h1>

      {/* Bộ lọc nằm ngoài vùng cuộn */}

      <FilterBar
        title='Bộ lọc thông báo'
        fields={[
          {
            key: "search",
            kind: "search",
            label: "Tìm kiếm",
            wide: true,
            placeholder: "Mã hồ sơ, mã đối tượng hoặc nội dung...",
          },
          {
            key: "status",
            kind: "select",
            label: "Trạng thái",
            options: [
              {
                value: "unread",
                label: "Chưa đọc",
              },
              {
                value: "read",
                label: "Đã đọc",
              },
            ],
          },
          {
            key: "category",
            kind: "select",
            label: "Nhóm nội dung",
            options: categories.map((value) => ({
              value,
              label: value,
            })),
          },
        ]}
        values={filters}
        onChange={(key, value) =>
          setFilters((previous) => ({
            ...previous,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
        totalCount={feed.items.length}
        resultCount={rows.length}
        countLabel='thông báo'
      />

      {/* Danh sách thông báo có thanh cuộn */}

      <div
        className='portal-notifications-list'
        tabIndex={0}
        role='region'
        aria-label='Danh sách tất cả thông báo'>
        {rows.map((item) => (
          <NotificationItem key={item.id} item={item} onRead={feed.markRead} />
        ))}

        {rows.length === 0 && (
          <EmptyState variant='shared' message='Không có thông báo phù hợp.' />
        )}
      </div>
    </section>
  );
}
