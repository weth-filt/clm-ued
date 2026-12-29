import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import type {
  ReviewContract,
} from "../../data/reviewerData";

import {
  useReviewer,
  isPending,
} from "../../context/ReviewerContext";

import {
  BackBar,
  PageHeading,
  Panel,
  StatusBadge,
} from "../../components/reviewer/ReviewerUI";

interface ReviewerDetailFormProps {
  contract: ReviewContract;
  exceptionMode: boolean;
}

export default function ReviewerDetailForm({
  contract,
  exceptionMode,
}: ReviewerDetailFormProps) {
  const navigate = useNavigate();

  const {
    drafts,
    saveDraft,
    completeReview,
  } = useReviewer();

  const [showModal, setShowModal] =
    useState(false);

  const [reasonType, setReasonType] =
    useState("Nội dung điều khoản");

  const [reason, setReason] =
    useState("");

  const [error, setError] =
    useState("");

  const [attachmentInfo, setAttachmentInfo] =
    useState("");

  const completed = !isPending(contract);

  const note = completed
    ? contract.review?.note ?? ""
    : drafts[contract.id] ?? "";

  const exceptionClause = contract.clauses.find(
    (clause) =>
      clause.id === contract.exception?.clauseId
  );

  const missingException =
    exceptionMode && !exceptionClause;

  const comparePath =
    `/reviewer/compare/${contract.id}` +
    `?from=${exceptionMode ? "exception" : "detail"}`;

  const backPath = completed
    ? "/reviewer/history"
    : exceptionMode
      ? "/reviewer/exceptions"
      : "/reviewer/pending";

  // Hoàn tất thẩm định và chuyển duyệt
  function handleCompleteReview() {
    if (completed || missingException) return;

    if (!note.trim()) {
      setError(
        "Vui lòng nhập nhận xét thẩm định."
      );

      return;
    }

    completeReview(
      contract.id,
      "forwarded",
      note.trim()
    );

    navigate("/reviewer/history");
  }

  // Yêu cầu Người tạo chỉnh sửa hồ sơ
  function handleRequestRevision() {
    if (completed) return;

    if (!reason.trim()) {
      setError(
        "Vui lòng nhập lý do yêu cầu chỉnh sửa."
      );

      return;
    }

    completeReview(
      contract.id,
      "revision",
      note.trim(),
      `${reasonType}: ${reason.trim()}`
    );

    setShowModal(false);

    navigate("/reviewer/history");
  }

  return (
    <>
      <BackBar
        to={backPath}
        label="Quay lại danh sách"
      >
        {exceptionMode && (
          <Link
            to={comparePath}
            className="rv-btn rv-btn-outline rv-btn-small"
          >
            So sánh phiên bản
          </Link>
        )}

        <span className="rv-badge rv-badge-pending">
          {contract.id} · Chế độ chỉ đọc
        </span>
      </BackBar>

      <PageHeading>
        {exceptionMode
          ? `Chi tiết thẩm định ngoại lệ: ${
              exceptionClause?.title ?? contract.title
            }`
          : `Thẩm định hồ sơ: ${contract.title}`}
      </PageHeading>

      <div className="rv-detail-grid">

        {/* CỘT BÊN TRÁI */}

        <div className="rv-detail-left">

          {!exceptionMode && (
            <Panel title="1. Thông tin các bên tham gia">
              <div className="rv-party-grid">
                <div>
                  <strong>
                    Bên A (Nhà trường)
                  </strong>

                  <p>
                    Trường Đại học Sư phạm – ĐHĐN
                  </p>

                  <p>
                    Đơn vị chủ trì: {contract.unit}
                  </p>

                  <p>
                    Người tạo: {contract.creator}
                  </p>
                </div>

                <div>
                  <strong>
                    Bên B (Đối tác)
                  </strong>

                  <p>{contract.partner}</p>

                  <p>
                    Loại hợp đồng: {contract.type}
                  </p>
                </div>
              </div>
            </Panel>
          )}

          {exceptionClause && (
            <Panel
              title={
                exceptionMode
                  ? "Đối chiếu điều khoản cần thẩm định"
                  : "2. Đề nghị điều khoản ngoại lệ"
              }
            >
              <h4>
                Điều {exceptionClause.id} –
                {" "}{exceptionClause.title}
              </h4>

              <div
                className={
                  exceptionMode
                    ? "rv-clause-pair"
                    : "rv-clause-stack"
                }
              >
                <div className="rv-clause-normal">
                  <strong>
                    Điều khoản chuẩn của Nhà trường
                  </strong>

                  <p>
                    {exceptionClause.original}
                  </p>
                </div>

                <div className="rv-clause-warning">
                  <strong>
                    Nội dung đề nghị ngoại lệ từ Đối tác
                  </strong>

                  <p>
                    {exceptionClause.current}
                  </p>
                </div>
              </div>

              {!exceptionMode && (
                <Link
                  to={`/reviewer/exceptions/${contract.id}`}
                  className="rv-text-link"
                >
                  Xem chi tiết thẩm định ngoại lệ →
                </Link>
              )}
            </Panel>
          )}

          {missingException && (
            <Panel title="Thông tin ngoại lệ">
              <p className="rv-error">
                Không tìm thấy nội dung điều khoản
                cần thẩm định ngoại lệ.
              </p>
            </Panel>
          )}

          {!exceptionMode && (
            <Panel title="3. Nội dung hợp đồng (Chỉ đọc)">
              <div className="rv-contract-document">

                <h3>{contract.title}</h3>

                {contract.clauses.map((clause) => (
                  <article
                    key={clause.id}
                    className="rv-document-clause"
                  >
                    <strong>
                      Điều {clause.id}.
                      {" "}{clause.title}
                    </strong>

                    {clause.fixed && (
                      <span className="rv-fixed-label">
                        Cố định
                      </span>
                    )}

                    <p>{clause.current}</p>
                  </article>
                ))}
              </div>
            </Panel>
          )}
        </div>

        {/* CỘT BÊN PHẢI */}

        <div className="rv-detail-right">

          {!exceptionMode && (
            <>
              <Panel title="4. Tài liệu đính kèm">
                {contract.attachments.map((file) => (
                  <div
                    key={file.name}
                    className="rv-attachment"
                  >
                    <span>📄 {file.name}</span>

                    {file.url ? (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Xem
                      </a>
                    ) : (
                      <button
                        className="rv-text-button"
                        onClick={() =>
                          setAttachmentInfo(
                            `${file.name}: Chưa có tệp thực tế.`
                          )
                        }
                      >
                        Xem
                      </button>
                    )}
                  </div>
                ))}

                {attachmentInfo && (
                  <p className="rv-muted">
                    {attachmentInfo}
                  </p>
                )}
              </Panel>

              <Panel title="5. Lịch sử phiên bản">
                {[...contract.versions]
                  .reverse()
                  .map((version) => (
                    <div
                      key={version.name}
                      className="rv-version-row"
                    >
                      <strong>
                        {version.name}
                      </strong>

                      <span>{version.date}</span>
                    </div>
                  ))}

                <Link
                  to={comparePath}
                  className="rv-text-link"
                >
                  So sánh phiên bản →
                </Link>
              </Panel>
            </>
          )}

          <Panel
            title={
              exceptionMode
                ? "Ý kiến thẩm định ngoại lệ"
                : "6. Khu vực ghi nhận xét thẩm định"
            }
          >
            <label
              className="rv-label"
              htmlFor="review-note"
            >
              {exceptionMode
                ? "Đánh giá rủi ro pháp lý và tài chính"
                : "Nhận xét thẩm định"}
            </label>

            <textarea
              id="review-note"
              className="rv-textarea"
              rows={exceptionMode ? 8 : 6}
              value={note}
              readOnly={completed}
              placeholder="Nhập nhận xét thẩm định..."
              onChange={(event) => {
                saveDraft(
                  contract.id,
                  event.target.value
                );

                setError("");
              }}
            />

            {error && !showModal && (
              <p className="rv-error">
                {error}
              </p>
            )}

            {completed && contract.review && (
              <div className="rv-review-result">
                <StatusBadge
                  status={contract.status}
                />

                <p>
                  Ngày hoàn tất:
                  {" "}{contract.review.completedAt}
                </p>

                {contract.review.reason && (
                  <p>
                    Lý do:
                    {" "}{contract.review.reason}
                  </p>
                )}
              </div>
            )}
          </Panel>
        </div>
      </div>

      {/* THANH HÀNH ĐỘNG */}

      {!completed && (
        <div className="rv-action-bar">
          <p>
            Người thẩm định không được tự sửa
            nội dung hợp đồng hoặc phê duyệt
            cuối cùng.
          </p>

          <div className="rv-action-buttons">
            <button
              className="rv-btn rv-btn-warning"
              onClick={() => {
                setError("");
                setShowModal(true);
              }}
            >
              Yêu cầu chỉnh sửa
            </button>

            <button
              className="rv-btn rv-btn-primary"
              disabled={missingException}
              onClick={handleCompleteReview}
            >
              ✓ Hoàn tất thẩm định và chuyển duyệt
            </button>
          </div>
        </div>
      )}

      {/* MODAL YÊU CẦU CHỈNH SỬA */}

      {showModal && (
        <div className="rv-modal-overlay">
          <section
            className="rv-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="revision-title"
          >
            <div className="rv-modal-header">
              <h3 id="revision-title">
                Yêu cầu chỉnh sửa hợp đồng
              </h3>

              <button
                aria-label="Đóng"
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
              >
                ×
              </button>
            </div>

            <div className="rv-modal-body">
              <p>
                <strong>Mã hợp đồng: </strong>
                {contract.id}
              </p>

              <label
                htmlFor="reason-type"
                className="rv-label"
              >
                Nhóm nội dung cần chỉnh sửa
              </label>

              <select
                id="reason-type"
                className="rv-input"
                value={reasonType}
                onChange={(event) =>
                  setReasonType(event.target.value)
                }
              >
                <option>
                  Nội dung điều khoản
                </option>

                <option>
                  Thông tin các bên
                </option>

                <option>
                  Hồ sơ đính kèm
                </option>

                <option>
                  Pháp lý và tài chính
                </option>

                <option>
                  Nội dung khác
                </option>
              </select>

              <label
                htmlFor="revision-reason"
                className="rv-label"
              >
                Lý do yêu cầu chỉnh sửa *
              </label>

              <textarea
                id="revision-reason"
                className="rv-textarea"
                rows={5}
                value={reason}
                placeholder="Nhập lý do yêu cầu chỉnh sửa..."
                onChange={(event) => {
                  setReason(event.target.value);
                  setError("");
                }}
                autoFocus
              />

              {error && (
                <p className="rv-error">
                  {error}
                </p>
              )}
            </div>

            <div className="rv-modal-footer">
              <button
                className="rv-btn rv-btn-outline"
                onClick={() => {
                  setShowModal(false);
                  setError("");
                }}
              >
                Hủy
              </button>

              <button
                className="rv-btn rv-btn-primary"
                onClick={handleRequestRevision}
              >
                Gửi yêu cầu chỉnh sửa
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}