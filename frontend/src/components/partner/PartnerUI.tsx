import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import BackBar from "../navigation/BackBar";
import StatusBadge from "../ui/StatusBadge";

import { PARTNER_STATUS, type SharedContract } from "../../types/partner";

export function PartnerPage({
  title,
  children,
  back = "/partner/contracts",
  actions,
}: {
  title: string;
  children: ReactNode;
  back?: string;
  actions?: ReactNode;
}) {
  return (
    <>
      <BackBar to={back} label='Quay lại' variant='shared'>
        {actions}
      </BackBar>

      <h1 className='pt-heading'>{title}</h1>

      {children}
    </>
  );
}

export function PartnerStatus({ contract }: { contract: SharedContract }) {
  return (
    <StatusBadge
      tone={
        contract.status === "waiting" ? "yellow"
        : contract.status === "approved" ?
          "green"
        : "blue"
      }>
      {PARTNER_STATUS[contract.status]}
    </StatusBadge>
  );
}

export const partnerPath = (id: string) =>
  "/partner/contracts/" + encodeURIComponent(id);

export const partnerDate = (value: string) =>
  new Date(value).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
  });

export function ContractProgress({ contract }: { contract: SharedContract }) {
  const current = {
    waiting: 1,
    submitted: 2,
    reviewing: 2,
    approved: 4,
  }[contract.status];

  const steps = [
    "Khởi tạo và mời đối tác",
    "Đối tác bổ sung thông tin",
    "Thẩm định nhà trường",
    "Phê duyệt nội bộ",
  ];

  return (
    <section className='pt-progress'>
      <h2>Theo dõi trạng thái hợp đồng</h2>

      <ol>
        {steps.map((step, i) => (
          <li
            key={step}
            className={
              i < current ? "pt-done"
              : i === current ?
                "pt-current"
              : ""
            }
            aria-current={i === current ? "step" : undefined}>
            <strong>
              {i + 1}. {step}
            </strong>

            <span>
              {i < current ?
                "Hoàn tất"
              : i === current ?
                contract.status === "submitted" ?
                  "Chờ thẩm định"
                : "Đang thực hiện"
              : "Chờ xử lý"}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function ReadOnlyDraft({ contract }: { contract: SharedContract }) {
  return (
    <section className='pt-draft'>
      <h2>Nội dung dự thảo được chia sẻ (Chỉ đọc)</h2>

      {contract.clauses.map((c) => (
        <p key={c.id}>
          <strong>
            Điều {c.id}. {c.title}:{" "}
          </strong>

          {c.content}
        </p>
      ))}

      <div className='pt-privacy'>
        <ShieldCheck size={18} />
        Nhận xét thẩm định và trao đổi nội bộ của UED không được hiển thị.
      </div>
    </section>
  );
}
