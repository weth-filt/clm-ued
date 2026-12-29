import { Stamp, History } from "lucide-react";

import QuickActionCard from "../../components/dashboard/QuickActionCard";

import { useApprover } from "../../context/ApproverContext";

export default function ApproverDashboardPage() {
  const { userName, contracts } = useApprover();

  const pending = contracts.filter((item) => !item.decision).length;

  const completed = contracts.length - pending;

  return (
    <>
      <section className='ap-welcome'>
        <h1>Chào mừng, {userName}</h1>

        <p>
          Chọn chức năng để xem xét và phê duyệt nội bộ các hợp đồng thuộc thẩm
          quyền.
        </p>
      </section>

      <div className='ap-tabbar'>
        <span>Phê duyệt hợp đồng</span>
      </div>

      <div className='ap-feature-grid'>
        <QuickActionCard
          variant='shared'
          to='/approver/pending'
          title='Hợp đồng chờ duyệt'
          description={`${pending} hồ sơ đã hoàn tất thẩm định đang chờ phê duyệt`}
          icon={<Stamp size={30} />}
        />

        <QuickActionCard
          variant='shared'
          to='/approver/history'
          title='Lịch sử phê duyệt'
          description={`Tra cứu ${completed} hồ sơ đã có quyết định`}
          icon={<History size={30} />}
          color='green'
        />
      </div>

      <p className='ap-note'>
        Phê duyệt nội bộ không đồng nghĩa với ký số. Người duyệt không được
        chỉnh sửa trực tiếp nội dung hợp đồng.
      </p>
    </>
  );
}
