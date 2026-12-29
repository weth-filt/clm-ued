import Card from "../ui/Card";

import { BadgeCheck } from "lucide-react";

import {
  type ApprovalContract,
  APPROVAL_LABELS,
  formatApprovalDate,
  formatApprovalValue,
} from "../../types/approver";

export default function ApprovalRecord({
  contract,
}: {
  contract: ApprovalContract;
}) {
  const history = [
    ...contract.history,

    ...(contract.decision
      ? [
          {
            actor: contract.decision.actor,
            date: contract.decision.date,
            action:
              APPROVAL_LABELS[
                contract.decision.result
              ],
          },
        ]
      : []),
  ].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="ap-detail-grid">

      {/* CỘT TRÁI */}
      <div className="ap-detail-column">

        <Card variant="shared">
          <dl className="ap-summary">
            <div>
              <dt>Bên A (Đơn vị đề xuất)</dt>
              <dd>{contract.unit}</dd>
            </div>

            <div>
              <dt>Bên B (Đối tác)</dt>
              <dd>{contract.partner}</dd>
            </div>

            <div>
              <dt>Giá trị hợp đồng</dt>

              <dd className="ap-money">
                {formatApprovalValue(
                  contract.value
                )}
              </dd>
            </div>
          </dl>
        </Card>

        <Card
          variant="shared"
          title="Nội dung hợp đồng (Chỉ đọc)"
        >
          <article className="ap-document">
            <h2>{contract.title}</h2>

            {contract.clauses.map((clause) => (
              <section key={clause.title}>
                <h3>{clause.title}</h3>

                <p>{clause.content}</p>
              </section>
            ))}
          </article>
        </Card>
      </div>

      {/* CỘT PHẢI */}
      <div className="ap-detail-column">

        <Card
          variant="shared"
          className="ap-review-card"
          title={
            <>
              <BadgeCheck size={20} />
              Kết quả thẩm định
            </>
          }
        >
          <p>
            <strong>Người thẩm định: </strong>
            {contract.review.reviewer}
          </p>

          <p>
            <strong>Ngày: </strong>

            {formatApprovalDate(
              contract.review.date
            )}
          </p>

          <p>
            <strong>Nhận xét: </strong>
            {contract.review.note}
          </p>
        </Card>

        <Card
          variant="shared"
          title="Lịch sử xử lý hồ sơ"
        >
          <ul className="ap-history">
            {history.map((item, index) => (
              <li key={index}>
                <strong>{item.action}</strong>

                <span>
                  {formatApprovalDate(item.date)}
                  {" · "}
                  {item.actor}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </div>
  );
}