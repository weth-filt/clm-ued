import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { FileText, UserPlus, PencilLine } from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import {
  Toolbar,
  Panel,
  Dialog,
  Tag,
  Status,
  MissingContract,
} from "../../components/clm/CreatorUI";

import {
  canEdit,
  contractPath,
  formatDate,
  isLocked,
  money,
} from "../../utils/creatorHelpers";

export default function ContractDetailPage() {
  const { id } = useParams();

  const { contracts, saveContract } = useCreatorDemo();

  const contract = contracts.find(
    (item) => item.id === id
  );

  const [compare, setCompare] = useState(false);
  const [attachment, setAttachment] = useState("");

  if (!contract) {
    return <MissingContract />;
  }

  const path = contractPath(contract.id);

  return (
    <>
      <Toolbar
        backTo="/creator/contracts"
        backLabel="Quay lại danh sách hợp đồng"
      >
        <Tag>
          {contract.id} · Phiên bản {contract.version}
        </Tag>

        <Status status={contract.status} />
      </Toolbar>

      {/* Cảnh báo xung đột */}
      {contract.conflict && (
        <div className="clm-alert clm-warn clm-line">
          <div>
            <strong>Phát hiện xung đột phiên bản</strong>

            <p>
              Đối tác vừa cập nhật thông tin. Vui lòng kiểm
              tra trước khi chỉnh sửa.
            </p>
          </div>

          <button
            className="clm-btn clm-outline-warning"
            onClick={() => setCompare(true)}
          >
            Đối chiếu xung đột
          </button>
        </div>
      )}

      {isLocked(contract) && (
        <div className="clm-alert clm-info">
          Hồ sơ đang bị khóa vì đối tác đang bổ sung thông tin.
        </div>
      )}

      <Panel title={`Chi tiết hồ sơ: ${contract.title}`}>
        <div className="clm-detail-grid">
          {/* Cột thông tin hợp đồng */}
          <div className="clm-stack">
            <section className="clm-subpanel">
              <div className="clm-form-grid">
                <div>
                  <small>Mẫu hợp đồng áp dụng</small>
                  <p>
                    <strong>{contract.templateId}</strong>
                  </p>
                </div>

                <div>
                  <small>Thời hạn thực hiện</small>

                  <p>
                    {formatDate(contract.start)} –{" "}
                    {formatDate(contract.end)}
                  </p>
                </div>

                <div>
                  <small>Bên A (Nhà trường)</small>

                  <p>
                    Trường ĐH Sư phạm – ĐH Đà Nẵng
                    ({contract.department})
                  </p>
                </div>

                <div>
                  <small>Bên B (Đối tác)</small>
                  <p>{contract.partner || "Chưa cập nhật"}</p>
                </div>
              </div>
            </section>

            <section className="clm-subpanel">
              <h2>Tóm tắt nội dung & điều khoản</h2>

              <p>
                <strong>Điều 1. Nội dung phối hợp:</strong>{" "}
                {contract.scope || "Chưa cập nhật"}
              </p>

              <p>
                <strong>Điều 2. Kinh phí:</strong>{" "}
                {money(contract.value)}
              </p>

              <p>
                <strong>Điều 3. Điều khoản cố định:</strong>{" "}
                Không chỉnh sửa trực tiếp.
              </p>

              {contract.externalReason && (
                <p>
                  Lý do sử dụng mẫu đối tác:{" "}
                  {contract.externalReason}
                </p>
              )}
            </section>

            <section className="clm-subpanel">
              <h2>Tài liệu đính kèm</h2>

              {contract.attachments.length ? (
                contract.attachments.map((file) => (
                  <div
                    className="clm-attachment"
                    key={file}
                  >
                    <span>{file}</span>

                    <button
                      className="clm-btn"
                      onClick={() => setAttachment(file)}
                    >
                      Xem thông tin
                    </button>
                  </div>
                ))
              ) : (
                <p className="clm-muted">
                  Chưa có tài liệu đính kèm.
                </p>
              )}
            </section>
          </div>

          {/* Cột lịch sử xử lý */}
          <div className="clm-stack">
            {contract.reviewNote && (
              <section className="clm-alert clm-danger">
                <h2>
                  Yêu cầu chỉnh sửa từ người thẩm định
                </h2>

                <p>
                  <strong>{contract.reviewer}:</strong>{" "}
                  {contract.reviewNote}
                </p>
              </section>
            )}

            <section className="clm-subpanel">
              <h2>Lịch sử xử lý hồ sơ</h2>

              <div className="clm-history">
                {contract.history.map((history, index) => (
                  <div key={index}>
                    <strong>
                      {history.date} – {history.action}
                    </strong>

                    <p>{history.actor}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="clm-bottom-actions">
          {contract.status === "Đã phê duyệt nội bộ" ? (
            <Link className="clm-btn" to={`${path}/pdf`}>
              <FileText size={16} />
              Xem & tải PDF
            </Link>
          ) : (
            <button className="clm-btn" disabled>
              <FileText size={16} />
              Xem & tải PDF
            </button>
          )}

          {canEdit(contract) && (
            <>
              <Link
                className="clm-btn"
                to={`${path}/invite`}
              >
                <UserPlus size={16} />
                Mời đối tác bổ sung
              </Link>

              <Link
                className="clm-btn clm-primary clm-push"
                to={`${path}/edit`}
              >
                <PencilLine size={16} />
                Chỉnh sửa & gửi lại thẩm định
              </Link>
            </>
          )}
        </div>
      </Panel>

      {/* Dialog đối chiếu phiên bản */}
      {compare && contract.conflict && (
        <Dialog
          title="Đối chiếu xung đột phiên bản"
          onClose={() => setCompare(false)}
          wide
        >
          <div className="clm-form-grid">
            <section className="clm-subpanel">
              <h2>Phiên bản trước</h2>
              <p>{contract.conflict.previous}</p>
            </section>

            <section className="clm-subpanel">
              <h2>Phiên bản hiện tại</h2>
              <p>{contract.conflict.current}</p>
            </section>
          </div>

          <div className="clm-actions clm-end">
            <button
              className="clm-btn"
              onClick={() => setCompare(false)}
            >
              Hủy bỏ
            </button>

            <button
              className="clm-btn clm-primary"
              onClick={() => {
                saveContract(
                  {
                    ...contract,
                    conflict: undefined,
                  },
                  "Đã đối chiếu phiên bản (demo)"
                );

                setCompare(false);
              }}
            >
              Xác nhận đã đối chiếu
            </button>
          </div>
        </Dialog>
      )}

      {attachment && (
        <Dialog
          title="Thông tin tài liệu"
          onClose={() => setAttachment("")}
        >
          <p>{attachment}</p>
          <p>Chưa kết nối kho lưu trữ tài liệu.</p>
        </Dialog>
      )}
    </>
  );
}