import { useState } from "react";
import { Link } from "react-router-dom";

import {
  ClipboardList,
  FileDiff,
  CheckCircle,
  ChevronRight,
} from "lucide-react";

import QuickActionCard from "../../components/dashboard/QuickActionCard";

import { useReviewer, isPending } from "../../context/ReviewerContext";

import {
  Panel,
  PermissionNotice,
  StatusBadge,
} from "../../components/reviewer/ReviewerUI";

export default function ReviewerDashboardPage() {
  const { userName, contracts } = useReviewer();

  const [tab, setTab] = useState<"workflow" | "legal">("workflow");

  const pending = contracts.filter(isPending);

  const exceptions = pending.filter((item) => item.exception);

  const history = contracts.filter((item) => !isPending(item));

  const cards = [
    {
      icon: <ClipboardList size={32} />,
      title: "Hợp đồng chờ thẩm định",
      description: `${pending.length} hồ sơ đang chờ xử lý`,
      color: "blue",
      path: "/reviewer/pending",
    },
    {
      icon: <FileDiff size={32} />,
      title: "Yêu cầu thay đổi điều khoản",
      description: `${exceptions.length} hồ sơ ngoại lệ`,
      color: "orange",
      path: "/reviewer/exceptions",
    },
    {
      icon: <CheckCircle size={32} />,
      title: "Hồ sơ đã thẩm định",
      description: `${history.length} hồ sơ đã xử lý`,
      color: "green",
      path: "/reviewer/history",
    },
  ] as const;

  return (
    <>
      <section className='rv-welcome'>
        <h1>Chào mừng, {userName}</h1>

        <p>
          Kiểm tra pháp lý, rà soát điều khoản ngoại lệ và thẩm định hồ sơ hợp
          đồng.
        </p>
      </section>

      <div className='rv-tabs'>
        <button
          className={tab === "workflow" ? "active" : ""}
          onClick={() => setTab("workflow")}>
          Nghiệp vụ thẩm định
        </button>

        <button
          className={tab === "legal" ? "active" : ""}
          onClick={() => setTab("legal")}>
          Quy chuẩn pháp lý
        </button>
      </div>

      {tab === "workflow" ?
        <>
          <div className='rv-home-grid'>
            {cards.map((card) => (
              <QuickActionCard
                key={card.path}
                variant='reviewer'
                to={card.path}
                title={card.title}
                description={card.description}
                icon={card.icon}
                color={card.color}
              />
            ))}
          </div>

          <div className='rv-dashboard-preview'>
            <Panel title='Hồ sơ đang chờ xử lý'>
              {pending.slice(0, 4).map((item) => (
                <Link
                  to={`/reviewer/detail/${item.id}`}
                  key={item.id}
                  className='rv-preview-item'>
                  <div className='rv-preview-content'>
                    <strong>{item.title}</strong>

                    <span>
                      {item.id} · {item.unit}
                    </span>

                    <span>{item.received}</span>
                  </div>

                  <StatusBadge status={item.status} />
                </Link>
              ))}

              {pending.length === 0 && <p>Không có hồ sơ đang chờ xử lý.</p>}

              <Link to='/reviewer/pending' className='rv-preview-link'>
                Xem tất cả hồ sơ
                <ChevronRight size={16} />
              </Link>
            </Panel>
          </div>
        </>
      : <Panel title='Quy chuẩn pháp lý và nghiệp vụ'>
          <ul className='rv-legal-list'>
            <li>Kiểm tra thông tin các bên tham gia.</li>
            <li>Kiểm tra hồ sơ và tài liệu đính kèm.</li>
            <li>Đối chiếu với mẫu của Nhà trường.</li>
            <li>Đánh giá điều khoản ngoại lệ.</li>
            <li>Chuyển cấp có thẩm quyền xem xét.</li>
          </ul>

          <p className='rv-muted'>
            Chưa cấu hình tài liệu quy chuẩn chính thức.
          </p>
        </Panel>
      }

      <PermissionNotice />
    </>
  );
}
