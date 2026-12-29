import type {
  ContractTemplate,
  CreatorContract,
  ClauseRequest,
  CreatorNotice,
} from "../types/creatorDemo";

export const CREATOR_NAME = "TS. Nguyễn Thị Bình";
export const DEPARTMENT = "Khoa Toán – Tin";

export const templates: ContractTemplate[] = [
  {
    id: "MAU-HD-01",
    version: "v2.1",
    name: "Hợp đồng Thỉnh giảng & Giảng dạy",
    type: "Thỉnh giảng",
    description:
      "Áp dụng cho giảng viên thỉnh giảng, báo cáo viên chuyên đề tại các khoa đào tạo đại học và sau đại học.",
    fixedClause:
      "Quyền và nghĩa vụ các bên, bảo mật học liệu và giải quyết tranh chấp theo quy định của Nhà trường.",
  },
  {
    id: "MAU-HD-02",
    version: "v1.4",
    name: "Hợp đồng Nghiên cứu khoa học & Chuyển giao",
    type: "Nghiên cứu khoa học",
    description:
      "Dùng cho đề tài nghiên cứu phối hợp với doanh nghiệp, viện nghiên cứu hoặc đơn vị tài trợ bên ngoài.",
    fixedClause:
      "Quyền sở hữu trí tuệ và bảo mật dữ liệu theo quy định của Nhà trường.",
  },
  {
    id: "MAU-HD-03",
    version: "v3.0",
    name: "Hợp đồng Hợp tác đào tạo & Thực tập",
    type: "Hợp tác đào tạo",
    description:
      "Thỏa thuận tiếp nhận sinh viên kiến tập, thực tập sư phạm hoặc liên kết đào tạo.",
    fixedClause:
      "Trách nhiệm các bên và bảo mật thông tin người học.",
  },
  {
    id: "MAU-HD-04",
    version: "v1.2",
    name: "Hợp đồng Mua sắm thiết bị & Dịch vụ CNTT",
    type: "Mua sắm & CNTT",
    description:
      "Áp dụng cho mua sắm trang thiết bị phòng thí nghiệm, phần mềm đào tạo và bảo trì hạ tầng.",
    fixedClause:
      "Nghĩa vụ bàn giao, bảo hành và giải quyết tranh chấp.",
  },
  {
    id: "MAU-HD-05",
    version: "v1.0",
    name: "Biên bản ghi nhớ hợp tác (MOU)",
    type: "MOU",
    description:
      "Văn bản khung thiết lập quan hệ hợp tác giữa Nhà trường và các đối tác.",
    fixedClause:
      "Nguyên tắc hợp tác và bảo mật thông tin.",
  },
];

function createMockContract(
  id: string,
  templateIndex: number,
  data: Partial<CreatorContract>
): CreatorContract {
  const template = templates[templateIndex];

  return {
    id,
    templateId: template.id,
    title: template.name,
    type: template.type,
    department: DEPARTMENT,
    partner: "",
    email: "",
    value: "",
    quantity: "",
    scope: "",
    start: "2026-10-01",
    end: "2027-12-31",
    created: "2026-12-20",
    status: "Bản nháp",
    locked: false,
    version: "v1.0",
    attachments: [],
    history: [
      {
        date: "20/12/2026 10:30",
        actor: CREATOR_NAME,
        action: "Khởi tạo hồ sơ",
      },
    ],
    ...data,
  };
}

export const initialContracts: CreatorContract[] = [
  createMockContract("HD-2026-0148", 0, {
    title: "Hợp đồng thỉnh giảng môn Giải tích ứng dụng",
    partner: "PGS.TS. Lê Minh Tuấn",
    email: "lmtuan@example.org",
    value: "18500000",
    quantity: "45",
    scope: "Giảng dạy môn Giải tích ứng dụng HK1",
    start: "2026-09-01",
    end: "2027-01-15",
    deadline: {
      title: "Kết thúc giảng dạy HK1",
      date: "2027-01-15",
    },
  }),

  createMockContract("HD-2026-0142", 1, {
    title: "Hợp đồng NCKH Ứng dụng AI trong giảng dạy Toán",
    partner: "Viện Công nghệ Giáo dục Miền Trung",
    email: "hoptac@example.org",
    value: "180000000",
    scope: "Xây dựng bộ học liệu tương tác ứng dụng AI.",
    start: "2026-10-15",
    end: "2027-10-15",
    status: "Cần chỉnh sửa",
    version: "v1.2",
    reviewer: "ThS. Trần Văn Minh",
    reviewNote:
      "Bổ sung số tài khoản kho bạc tại Điều 2 và đính kèm quyết định giao nhiệm vụ.",
    attachments: [
      "Thuyet_minh_de_tai_AI_Toan.pdf",
      "Du_toan_kinh_phi_duyet.xlsx",
    ],
    conflict: {
      previous: "Thông tin đại diện phiên bản v1.1",
      current: "Đối tác đã bổ sung thông tin phiên bản v1.2",
    },
    history: [
      {
        date: "26/12/2026 14:20",
        actor: "ThS. Trần Văn Minh",
        action: "Trả về yêu cầu chỉnh sửa",
      },
      {
        date: "25/12/2026 09:15",
        actor: "Đối tác",
        action: "Cập nhật thông tin",
      },
      {
        date: "23/12/2026 16:00",
        actor: CREATOR_NAME,
        action: "Gửi thẩm định",
      },
    ],
  }),

  createMockContract("HD-2026-0135", 2, {
    title: "Thỏa thuận thực tập sư phạm tại THPT Phan Châu Trinh",
    partner: "Trường THPT Phan Châu Trinh",
    status: "Chờ thẩm định",
    start: "2026-08-01",
    end: "2027-06-30",
  }),

  createMockContract("HD-2026-0119", 3, {
    title: "Mua sắm phần mềm mô phỏng thí nghiệm Vật lý",
    partner: "Công ty TNHH Giải pháp Phần mềm Giáo dục Việt",
    status: "Đã phê duyệt nội bộ",
    value: "125000000",
    scope: "Cung cấp phần mềm mô phỏng thí nghiệm Vật lý.",
    start: "2026-07-01",
    end: "2026-12-31",
    deadline: {
      title: "Hạn nghiệm thu & thanh lý",
      date: "2026-12-31",
    },
  }),

  createMockContract("HD-2026-0131", 2, {
    title: "Thỏa thuận hợp tác đào tạo thực hành Tin học",
    status: "Cần chỉnh sửa",
    locked: true,
    reviewer: "PGS.TS. Phạm Quốc Huy",
    reviewNote: "Cập nhật số lượng sinh viên tiếp nhận mỗi học kỳ.",
  }),

  createMockContract("HD-2026-0098", 4, {
    title: "Biên bản ghi nhớ hợp tác nghiên cứu",
    partner: "Trường Đại học Sư phạm TP.HCM",
    status: "Đã phê duyệt nội bộ",
    end: "2027-01-25",
    deadline: {
      title: "Gia hạn hiệu lực MOU",
      date: "2027-01-25",
    },
  }),

  ...Array.from({ length: 8 }, (_, index) =>
    createMockContract(
      `HD-2026-${String(101 + index).padStart(4, "0")}`,
      index % templates.length,
      {
        title: `${templates[index % templates.length].name} - Hồ sơ ${index + 1}`,
      }
    )
  ),
];

export const initialRequests: ClauseRequest[] = [
  {
    id: "YC-01",
    contractId: "HD-2026-0142",
    clause: "Điều 4 – Điều chỉnh tỷ lệ tạm ứng",
    proposedBy: "Viện Công nghệ Giáo dục Miền Trung",
    reason: "Điều chỉnh tiến độ kinh phí.",
    date: "25/12/2026",
    status: "Chờ thẩm định ngoại lệ",
  },
  {
    id: "YC-02",
    contractId: "HD-2026-0135",
    clause: "Điều 6 – Gia hạn thời gian nghiệm thu",
    proposedBy: CREATOR_NAME,
    reason: "Phù hợp tiến độ thực tập.",
    date: "21/12/2026",
    status: "Đã chấp thuận",
  },
];

export const initialNotices: CreatorNotice[] = [
  {
    id: "TB-01",
    type: "Yêu cầu chỉnh sửa",
    title: "HD-2026-0142 được trả về yêu cầu bổ sung thông tin.",
    date: "26/12/2026 · 14:20",
    read: false,
    contractId: "HD-2026-0142",
  },
  {
    id: "TB-02",
    type: "Cảnh báo thời hạn",
    title: "HD-2026-0119 sắp đến hạn nghiệm thu và thanh lý.",
    date: "26/12/2026 · 08:00",
    read: false,
    contractId: "HD-2026-0119",
  },
  {
    id: "TB-03",
    type: "Phản hồi đối tác",
    title: "Đối tác đã cập nhật thông tin HD-2026-0142.",
    date: "25/12/2026 · 09:15",
    read: true,
    contractId: "HD-2026-0142",
  },
  {
    id: "TB-04",
    type: "Yêu cầu chỉnh sửa",
    title: "HD-2026-0131 cần cập nhật số lượng sinh viên.",
    date: "24/12/2026",
    read: false,
    contractId: "HD-2026-0131",
  },
  {
    id: "TB-05",
    type: "Cảnh báo thời hạn",
    title: "HD-2026-0148 sắp hết thời gian giảng dạy.",
    date: "24/12/2026",
    read: false,
    contractId: "HD-2026-0148",
  },
];