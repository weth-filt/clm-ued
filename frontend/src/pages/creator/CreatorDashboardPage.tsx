import { useState } from "react";
import { Link } from "react-router-dom";

import {
  FilePlus,
  FolderOpen,
  FilePenLine,
  Gavel,
  CalendarClock,
} from "lucide-react";

import { useCreatorDemo } from "../../context/CreatorDemoContext";

import { CREATOR_NAME, DEPARTMENT, templates } from "../../mock/creatorData";

import { useAuth } from "../../hooks/useAuth";

import QuickActionCard from "../../components/dashboard/QuickActionCard";

import { daysUntil } from "../../utils/creatorHelpers";

export default function CreatorDashboardPage() {
  const { contracts } = useCreatorDemo();

  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<"operations" | "guide">(
    "operations",
  );

  const revisions = contracts.filter(
    (item) => item.status === "Cần chỉnh sửa",
  ).length;

  const upcoming = contracts.filter(
    (item) => item.deadline && daysUntil(item.deadline.date) <= 30,
  ).length;

  const features = [
    {
      title: "Tạo hợp đồng",
      description: `Chọn từ ${templates.length} mẫu hợp đồng chuẩn của nhà trường`,

      icon: FilePlus,
      path: "/creator/templates",
      warning: false,
    },
    {
      title: "Hợp đồng của tôi",
      description: `Tra cứu và quản lý toàn bộ hồ sơ đã tạo (${contracts.length})`,

      icon: FolderOpen,
      path: "/creator/contracts",
      warning: false,
    },
    {
      title: "Hồ sơ cần chỉnh sửa",
      description: `${revisions} hồ sơ bị trả về từ thẩm định / phê duyệt`,

      icon: FilePenLine,
      path: "/creator/revisions",
      warning: revisions > 0,
    },
    {
      title: "Yêu cầu thay đổi điều khoản",
      description: "Theo dõi đề nghị điều chỉnh điều khoản với đối tác",

      icon: Gavel,
      path: "/creator/exceptions",
      warning: false,
    },
    {
      title: "Theo dõi thời hạn",
      description: `${upcoming} hợp đồng cần theo dõi thời hạn`,

      icon: CalendarClock,
      path: "/creator/obligations",
      warning: false,
    },
  ];

  return (
    <>
      <section className='creator-welcome'>
        <h1>Chào mừng, {user?.name ?? CREATOR_NAME}</h1>

        <p>
          Chọn chức năng để bắt đầu công việc quản lý và soạn thảo hợp đồng.
        </p>
      </section>

      <div className='creator-tabbar'>
        <button
          className={`creator-tab ${
            activeTab === "operations" ? "active is-active" : ""
          }`}
          onClick={() => setActiveTab("operations")}>
          Nghiệp vụ hợp đồng
        </button>

        <button
          className={`creator-tab ${
            activeTab === "guide" ? "active is-active" : ""
          }`}
          onClick={() => setActiveTab("guide")}>
          Hướng dẫn biểu mẫu
        </button>
      </div>

      {activeTab === "operations" ?
        <section className='creator-feature-grid'>
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <QuickActionCard
                key={feature.path}
                to={feature.path}
                title={feature.title}
                description={feature.description}
                icon={<Icon size={29} />}
                warning={feature.warning}
                variant='creator'
              />
            );
          })}
        </section>
      : <section className='creator-guide'>
          <h2>Hướng dẫn sử dụng biểu mẫu</h2>

          <ol>
            <li>Chọn mẫu hợp đồng phù hợp.</li>
            <li>Nhập thông tin hợp đồng.</li>
            <li>Kiểm tra nội dung và điều khoản.</li>
            <li>Xem trước hợp đồng.</li>
            <li>Lưu nháp hoặc gửi thẩm định.</li>
          </ol>

          <Link to='/creator/templates' className='creator-primary-button'>
            Chọn mẫu hợp đồng
          </Link>
        </section>
      }

      <div className='creator-permission-note'>
        Chức năng hiển thị theo quyền Người tạo hợp đồng. Dữ liệu minh họa của
        đơn vị {user?.department ?? DEPARTMENT}.
      </div>
    </>
  );
}
