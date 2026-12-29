import { useParams } from "react-router-dom";

import { ShieldAlert } from "lucide-react";

import { useManager } from
  "../../context/ManagerContext";

import { managerDate } from
  "../../types/manager";

import { ManagerPage } from
  "../../components/manager/ManagerUI";

import Card from "../../components/ui/Card";

import { EmptyState } from
  "../../components/ui/States";

export default function AuditDetailPage() {
  const { id } = useParams();

  const { audit } = useManager();

  const entry = audit.find(
    (item) => item.id === id
  );

  return (
    <ManagerPage
      title={
        "Chi tiết bản ghi nhật ký: " +
        (entry?.id ?? "")
      }
      back="/manager/audit"
      label="Quay lại nhật ký hệ thống"
    >
      {entry ? (
        <>
          <Card variant="shared">
            <dl className="mg-audit-meta">
              <div>
                <dt>Thời điểm ghi nhận</dt>
                <dd>{managerDate(entry.date)}</dd>
              </div>

              <div>
                <dt>Tác nhân thực hiện</dt>
                <dd>{entry.actor}</dd>
              </div>

              <div>
                <dt>Sự kiện</dt>
                <dd>{entry.event}</dd>
              </div>

              <div>
                <dt>Mã đối tượng liên quan</dt>
                <dd>{entry.target}</dd>
              </div>
            </dl>
          </Card>

          <div className="mg-warning">
            <ShieldAlert size={23} />

            <div>
              <strong>
                Không có quyền truy cập nội dung
                chi tiết hợp đồng
              </strong>

              <p>
                Người quản lý hệ thống chỉ xem
                siêu dữ liệu kỹ thuật và trạng thái
                chuyển bước, không mặc định được
                xem nội dung điều khoản hợp đồng.
              </p>
            </div>
          </div>
        </>
      ) : (
        <EmptyState
          variant="shared"
          message="Không tìm thấy bản ghi."
        />
      )}
    </ManagerPage>
  );
}