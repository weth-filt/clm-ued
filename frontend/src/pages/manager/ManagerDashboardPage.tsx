import {
  FileText,
  Files,
  ShieldCheck,
  Workflow,
  AlarmClock,
  ChartNoAxesColumn,
  ScrollText,
} from "lucide-react";

import QuickActionCard from
  "../../components/dashboard/QuickActionCard";

import { useManager } from
  "../../context/ManagerContext";

export default function ManagerDashboardPage() {
  const {
    userName,
    templates,
  } = useManager();

  const cards = [
    {
      path: "templates",
      title: "Quản lý mẫu hợp đồng",
      description:
        `Danh mục ${templates.length} mẫu hợp đồng chuẩn`,
      icon: FileText,
      color: "blue",
    },
    {
      path: "versions",
      title: "Quản lý phiên bản mẫu",
      description:
        "Lịch sử phát hành và hiệu lực mẫu",
      icon: Files,
      color: "blue",
    },
    {
      path: "clauses",
      title: "Quản lý điều khoản",
      description:
        "Thư viện điều khoản và quy tắc khóa",
      icon: ShieldCheck,
      color: "blue",
    },
    {
      path: "workflow",
      title: "Cấu hình quy trình phê duyệt",
      description:
        "Thiết lập các bước và ngưỡng trình duyệt",
      icon: Workflow,
      color: "blue",
    },
    {
      path: "reminders",
      title: "Cấu hình nhắc thời hạn",
      description:
        "Thiết lập các mốc cảnh báo",
      icon: AlarmClock,
      color: "orange",
    },
    {
      path: "reports",
      title: "Báo cáo vận hành",
      description:
        "Thống kê số lượng, thời gian xử lý",
      icon: ChartNoAxesColumn,
      color: "green",
    },
    {
      path: "audit",
      title: "Nhật ký hệ thống",
      description:
        "Theo dõi lịch sử cấu hình và sự kiện",
      icon: ScrollText,
      color: "blue",
    },
  ] as const;

  return (
    <>
      <section className="mg-welcome">
        <h1>Chào mừng, {userName}</h1>

        <p>
          Chọn chức năng cấu hình mẫu hợp đồng,
          điều khoản chuẩn, quy trình phê duyệt
          và theo dõi vận hành.
        </p>
      </section>

      <div className="mg-tab">
        <span>Cấu hình nghiệp vụ CLM</span>
      </div>

      <div className="mg-feature-grid">
        {cards.map((card) => (
          <QuickActionCard
            key={card.path}
            to={"/manager/" + card.path}
            title={card.title}
            description={card.description}
            icon={<card.icon size={29} />}
            variant="shared"
            color={card.color}
          />
        ))}
      </div>

      <p className="mg-note">
        Giới hạn quyền: Không tạo tài khoản,
        không cấp/thu hồi quyền, không phê duyệt
        thay và không mặc định xem nội dung
        mọi hợp đồng.
      </p>
    </>
  );
}