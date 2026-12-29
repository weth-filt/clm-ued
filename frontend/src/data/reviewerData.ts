export type ReviewStatus =
  | "pending"
  | "exception"
  | "forwarded"
  | "revision";

export interface ContractClause {
  id: string;
  title: string;
  original: string;
  current: string;
  fixed?: boolean;
}

export interface ContractAttachment {
  name: string;
  url?: string;
}

export interface ReviewContract {
  id: string;
  title: string;
  type: string;
  creator: string;
  unit: string;
  partner: string;
  received: string;
  status: ReviewStatus;

  exception?: {
    kind: string;
    clauseId: string;
  };

  clauses: ContractClause[];
  attachments: ContractAttachment[];

  versions: {
    name: string;
    date: string;
  }[];

  review?: {
    note: string;
    reason?: string;
    completedAt: string;
  };
}

export interface ReviewNotification {
  id: number;
  contractId: string;
  type: "new" | "exception";
  message: string;
  date: string;
  read: boolean;
}

export const STATUS_LABELS: Record<ReviewStatus, string> = {
  pending: "Chờ thẩm định",
  exception: "Có điều khoản ngoại lệ",
  forwarded: "Đã chuyển duyệt BGH",
  revision: "Yêu cầu chỉnh sửa",
};

function createContract(
  data: Omit<
    ReviewContract,
    "clauses" | "attachments" | "versions"
  >,
  changedClause?: ContractClause
): ReviewContract {
  return {
    ...data,

    clauses: [
      {
        id: "1",
        title: "Đối tượng hợp đồng",
        original: data.title,
        current: data.title,
        fixed: true,
      },
      {
        id: "2",
        title: "Trách nhiệm của các bên",
        original:
          "Các bên thực hiện đầy đủ trách nhiệm theo nội dung đã thống nhất.",
        current:
          "Các bên thực hiện đầy đủ trách nhiệm theo nội dung đã thống nhất.",
        fixed: true,
      },

      ...(changedClause ? [changedClause] : []),

      {
        id: "5",
        title: "Quyền sở hữu trí tuệ",
        original:
          "Thực hiện theo nội dung đã thống nhất trong hợp đồng.",
        current:
          "Thực hiện theo nội dung đã thống nhất trong hợp đồng.",
        fixed: true,
      },
    ],

    attachments: [
      {
        name: "Ho_so_hop_dong.pdf",
      },
      {
        name: "Phu_luc_hop_dong.pdf",
      },
    ],

    versions: [
      {
        name: "v1.1",
        date: "23/12/2026",
      },
      {
        name: "v1.2",
        date: data.received,
      },
    ],
  };
}

export const initialContracts: ReviewContract[] = [
  createContract({
    id: "HD-2026-0135",
    title: "Thỏa thuận thực tập sư phạm tại THPT Phan Châu Trinh",
    type: "Hợp tác đào tạo",
    creator: "Nguyễn Thị Bình",
    unit: "Khoa Toán – Tin",
    partner: "Trường THPT Phan Châu Trinh",
    received: "26/12/2026",
    status: "pending",
  }),

  createContract(
    {
      id: "HD-2026-0139",
      title: "Hợp đồng NCKH vật liệu bán dẫn thân thiện môi trường",
      type: "Nghiên cứu khoa học",
      creator: "Hoàng Văn An",
      unit: "Khoa Lý – Hóa",
      partner: "Công ty CP Công nghệ Xanh Miền Trung",
      received: "25/12/2026",
      status: "exception",

      exception: {
        kind: "Thay đổi tỷ lệ tạm ứng",
        clauseId: "4",
      },
    },
    {
      id: "4",
      title: "Tỷ lệ tạm ứng kinh phí nghiên cứu",
      original: "Tạm ứng 30% tổng giá trị hợp đồng sau khi ký kết.",
      current:
        "Tạm ứng 50% tổng giá trị hợp đồng để mua vật tư nghiên cứu.",
    }
  ),

  createContract({
    id: "HD-2026-0140",
    title: "Hợp đồng thỉnh giảng Tâm lý học giáo dục",
    type: "Thỉnh giảng",
    creator: "Lê Thị Thu Hà",
    unit: "Khoa Tâm lý – Giáo dục",
    partner: "Giảng viên thỉnh giảng",
    received: "24/12/2026",
    status: "pending",
  }),

  createContract(
    {
      id: "HD-2026-0142",
      title: "Hợp đồng NCKH ứng dụng AI trong giảng dạy Toán",
      type: "Nghiên cứu khoa học",
      creator: "Nguyễn Văn Nam",
      unit: "Khoa Toán – Tin",
      partner: "Công ty Công nghệ ABC",
      received: "25/12/2026",
      status: "exception",

      exception: {
        kind: "Thay đổi tỷ lệ tạm ứng",
        clauseId: "4",
      },
    },
    {
      id: "4",
      title: "Phương thức thanh toán",
      original:
        "Tạm ứng đợt 1 bằng 30% tổng giá trị hợp đồng (54.000.000 VNĐ) trong vòng 10 ngày làm việc.",
      current:
        "Tạm ứng đợt 1 bằng 50% tổng giá trị hợp đồng (90.000.000 VNĐ) trong vòng 10 ngày làm việc.",
    }
  ),

  createContract(
    {
      id: "HD-2026-0149",
      title: "Hợp tác đào tạo tiếng Anh học thuật",
      type: "Hợp tác đào tạo",
      creator: "Trần Thị Lan",
      unit: "Khoa Ngoại ngữ",
      partner: "Trung tâm Ngoại ngữ ABC",
      received: "24/12/2026",
      status: "exception",

      exception: {
        kind: "Sử dụng mẫu đối tác",
        clauseId: "4",
      },
    },
    {
      id: "4",
      title: "Điều kiện thực hiện hợp đồng",
      original: "Sử dụng mẫu hợp đồng của Nhà trường.",
      current: "Đối tác đề nghị sử dụng mẫu hợp đồng riêng.",
    }
  ),

  createContract({
    id: "HD-2026-0128",
    title: "Hợp đồng mua sắm hệ thống máy chủ phòng thí nghiệm AI",
    type: "Mua sắm",
    creator: "Nguyễn Văn Nam",
    unit: "Khoa Toán – Tin",
    partner: "Công ty Công nghệ ABC",
    received: "24/12/2026",
    status: "forwarded",

    review: {
      note: "Đã hoàn tất kiểm tra hồ sơ và chuyển cấp có thẩm quyền xem xét.",
      completedAt: "26/12/2026",
    },
  }),

  createContract({
    id: "HD-2026-0129",
    title: "Hợp đồng cung cấp thiết bị phục vụ giảng dạy",
    type: "Mua sắm",
    creator: "Lê Văn Hùng",
    unit: "Khoa Toán – Tin",
    partner: "Công ty Thiết bị ABC",
    received: "23/12/2026",
    status: "revision",

    review: {
      note: "Cần bổ sung tài liệu liên quan.",
      reason: "Tài liệu đính kèm chưa đầy đủ.",
      completedAt: "26/12/2026",
    },
  }),
];

export const initialNotifications: ReviewNotification[] = [
  {
    id: 1,
    contractId: "HD-2026-0135",
    type: "new",
    message:
      "HD-2026-0135 vừa được gửi chờ thẩm định.",
    date: "26/12/2026 - 10:15",
    read: false,
  },
  {
    id: 2,
    contractId: "HD-2026-0142",
    type: "exception",
    message:
      "HD-2026-0142 có đề nghị điều chỉnh Điều 4 từ phía đối tác.",
    date: "25/12/2026 - 09:30",
    read: false,
  },
  {
    id: 3,
    contractId: "HD-2026-0149",
    type: "exception",
    message:
      "HD-2026-0149 có đề nghị sử dụng mẫu hợp đồng của đối tác.",
    date: "24/12/2026 - 14:20",
    read: false,
  },
];