import type {
  SharedContract,
  PartnerInvite,
  PartnerRequest,
} from "../types/partner";

// Dữ liệu giả lập để kiểm thử.
const example: SharedContract = {
  id: "HD-2026-0139",
  title: "Hợp đồng NCKH Vật liệu bán dẫn thân thiện môi trường",
  unit: "Khoa Lý – Hóa",
  contact: "Cán bộ đầu mối Khoa Lý – Hóa",
  period: "23/12/2026 – 23/12/2027",
  status: "waiting",

  info: {
    organization: "Công ty Minh Họa",
    taxCode: "",
    bankAccount: "",
    representative: "Nguyễn Văn Mẫu",
  },

  clauses: [
    {
      id: "1",
      title: "Đối tượng hợp đồng",
      content: "Nghiên cứu vật liệu bán dẫn thân thiện môi trường.",
    },
    {
      id: "2",
      title: "Giá trị và tiến độ",
      content: "Kinh phí minh họa 120.000.000 VNĐ, thực hiện trong 12 tháng.",
    },
    {
      id: "3",
      title: "Quyền sở hữu trí tuệ",
      content: "Quyền và nghĩa vụ của các bên được xác định trong bản hợp đồng thống nhất.",
    },
  ],
};

export const partnerContracts: SharedContract[] = [
  example,

  {
    ...example,
    id: "HD-2026-0142",
    title: "Hợp đồng NCKH Ứng dụng AI trong giảng dạy Toán",
    unit: "Khoa Toán – Tin",
    contact: "Cán bộ đầu mối Khoa Toán – Tin",
    status: "reviewing",

    clauses: [
      {
        id: "1",
        title: "Nội dung phối hợp",
        content: "Xây dựng học liệu tương tác ứng dụng AI.",
      },
      {
        id: "2",
        title: "Giá trị hợp đồng",
        content: "Kinh phí minh họa 180.000.000 VNĐ.",
      },
      {
        id: "4",
        title: "Tỷ lệ tạm ứng",
        content: "Tạm ứng 30% giá trị hợp đồng.",
      },
    ],
  },

  {
    ...example,
    id: "HD-2026-0115",
  },

  {
    ...example,
    id: "HD-2026-0116",
    status: "approved",
  },
];

const hours = 72 * 60 * 60 * 1000;

const email = "partner@example.test";

export const partnerInvites: PartnerInvite[] = [
  {
    email,
    contractId: "HD-2026-0139",
    otp: "123456",
    expiresAt: Date.now() + hours,
  },
  {
    email,
    contractId: "HD-2026-0142",
    otp: "234567",
    expiresAt: Date.now() + hours,
  },
  {
    email,
    contractId: "HD-2026-0115",
    otp: "345678",
    expiresAt: Date.now() - 1000,
  },
  {
    email,
    contractId: "HD-2026-0116",
    otp: "456789",
    expiresAt: Date.now() + hours,
    revoked: true,
  },
];

export const partnerRequests: PartnerRequest[] = [
  {
    id: "REQ-DEMO-01",
    contractId: "HD-2026-0142",
    clauseId: "4",
    proposal: "Đề nghị xem xét tỷ lệ tạm ứng.",
    reason: "Điều chỉnh kế hoạch triển khai.",
    date: "2026-12-25T09:30:00+07:00",
    status: "pending",
    response: "UED đã ghi nhận đề nghị.",
  },
];