import type {
  ApprovalContract,
  ApprovalNotice,
} from "../types/approver";

import {
  formatApprovalValue,
} from "../types/approver";

export const APPROVER_NAME =
  "PGS.TS. Phạm Quốc Huy";

function sample(
  id: string,
  title: string,
  unit: string,
  partner: string,
  value: number,
  scope: string,
  decision?: ApprovalContract["decision"]
): ApprovalContract {
  const date = decision
    ? "2026-12-17T09:00:00+07:00"
    : "2026-12-26T15:05:00+07:00";

  return {
    id,
    title,
    unit,
    partner,
    value,
    decision,

    clauses: [
      {
        title: "Điều 1. Phạm vi thực hiện",
        content: scope,
      },
      {
        title: "Điều 2. Giá trị và phương thức thanh toán",
        content:
          value === 0
            ? "Các bên không phát sinh nghĩa vụ thanh toán."
            : `Giá trị hợp đồng: ${formatApprovalValue(value)}. Thanh toán theo thỏa thuận sau nghiệm thu.`,
      },
      {
        title: "Điều 3. Trách nhiệm và thực hiện",
        content:
          "Các bên thực hiện đúng phạm vi, tiến độ và trách nhiệm đã thống nhất.",
      },
    ],

    review: {
      reviewer: "ThS. Trần Văn Minh",
      date,
      note:
        "Đã hoàn tất thẩm định, đề xuất Ban Giám hiệu xem xét quyết định nội bộ.",
    },

    history: [
      {
        actor: "Nguyễn Văn Nam",
        action: "Khởi tạo hồ sơ",
        date: "2026-12-15T08:30:00+07:00",
      },
      {
        actor: "Nguyễn Văn Nam",
        action: "Gửi thẩm định",
        date: "2026-12-16T10:00:00+07:00",
      },
      {
        actor: "ThS. Trần Văn Minh",
        action: "Chuyển duyệt BGH",
        date,
      },
    ],
  };
}

export const approvalContracts: ApprovalContract[] = [
  sample(
    "HD-2026-0128",
    "Hợp đồng mua sắm hệ thống máy chủ phòng thí nghiệm AI",
    "Khoa Toán – Tin",
    "Công ty Công nghệ ABC",
    480000000,
    "Cung cấp 02 máy chủ tính toán GPU, kèm lắp đặt và bảo hành 36 tháng."
  ),

  sample(
    "HD-2026-0131",
    "Biên bản ghi nhớ hợp tác đào tạo với ĐH Sư phạm TP.HCM",
    "Phòng Đào tạo",
    "Trường Đại học Sư phạm TP.HCM",
    0,
    "Phối hợp tổ chức hoạt động đào tạo và trao đổi chuyên môn."
  ),

  sample(
    "HD-2026-0133",
    "Hợp đồng cung cấp thiết bị phòng thực hành",
    "Khoa Lý – Hóa",
    "Công ty Thiết bị Minh An",
    85000000,
    "Cung cấp thiết bị phục vụ chương trình thực hành."
  ),

  sample(
    "HD-2026-0119",
    "Mua sắm phần mềm mô phỏng thí nghiệm Vật lý",
    "Khoa Toán – Tin",
    "Công ty TNHH Giải pháp Phần mềm Giáo dục Việt",
    125000000,
    "Cung cấp phần mềm và tài liệu hướng dẫn sử dụng.",
    {
      result: "approved",
      actor: APPROVER_NAME,
      date: "2026-12-20T15:40:00+07:00",
      note: "Đồng ý phê duyệt nội bộ.",
    }
  ),

  sample(
    "HD-2026-0104",
    "Hợp đồng bảo trì hệ thống mạng ký túc xá",
    "Phòng QT-TB",
    "Đơn vị cung cấp dịch vụ mạng",
    65000000,
    "Kiểm tra và bảo trì hệ thống mạng.",
    {
      result: "rejected",
      actor: APPROVER_NAME,
      date: "2026-12-18T10:00:00+07:00",
      note: "Hồ sơ chưa đáp ứng yêu cầu trình duyệt.",
    }
  ),
];

export const approvalNotices: ApprovalNotice[] =
  approvalContracts
    .filter((item) => !item.decision)
    .map((item, index) => ({
      id: `notice-${item.id}`,
      contractId: item.id,
      date: item.review.date,
      read: index === 2,
    }));