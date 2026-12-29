import type {
  StandardClause,
  ManagedTemplate,
  ReminderConfig,
  AuditEntry,
  ReportRow,
  TemplateField,
} from "../types/manager";

export const MANAGER_NAME = "CN. Đặng Ngọc Mai";

export const initialClauses: StandardClause[] = [
  {
    id: "DK-CD-01",
    name: "Bảo mật thông tin và dữ liệu người học",
    group: "Tất cả mẫu",
    permission: "locked",
    content:
      "Các bên bảo mật thông tin được cung cấp trong phạm vi thực hiện hợp đồng.",
  },
  {
    id: "DK-TC-04",
    name: "Tạm ứng và quyết toán thuế TNCN",
    group: "Thỉnh giảng & NCKH",
    permission: "review",
    content:
      "Nội dung tạm ứng và quyết toán được xem xét theo hồ sơ cụ thể.",
  },
  {
    id: "DK-CD-02",
    name: "Quyền và nghĩa vụ các bên",
    group: "Tất cả mẫu",
    permission: "locked",
    content:
      "Các bên thực hiện trách nhiệm đã thống nhất trong hợp đồng.",
  },
];

export const defaultFields: TemplateField[] = [
  {
    id: "title",
    name: "Tên hợp đồng",
    type: "text",
    rule: "Tối đa 250 ký tự",
    owner: "creator",
    required: true,
  },
  {
    id: "quantity",
    name: "Số lượng hoặc khối lượng công việc",
    type: "number",
    rule: "Số nguyên lớn hơn 0",
    owner: "creator",
    required: true,
  },
  {
    id: "tax",
    name: "Mã số thuế",
    type: "text",
    rule: "10 hoặc 13 chữ số",
    owner: "partner",
    required: true,
  },
];

export const initialTemplates: ManagedTemplate[] = [
  [
    "MAU-HD-01",
    "Hợp đồng Thỉnh giảng & Giảng dạy",
    "v2.1",
    "2026-12-15",
    "v2.0",
  ],
  [
    "MAU-HD-02",
    "Hợp đồng Nghiên cứu khoa học & Chuyển giao",
    "v1.4",
    "2026-12-10",
    "v1.3",
  ],
  [
    "MAU-HD-03",
    "Hợp đồng Hợp tác đào tạo & Thực tập",
    "v3.0",
    "2026-12-01",
    "v2.0",
  ],
  [
    "MAU-HD-04",
    "Hợp đồng Mua sắm thiết bị & Dịch vụ CNTT",
    "v1.2",
    "2026-11-20",
    "v1.1",
  ],
  [
    "MAU-HD-05",
    "Biên bản ghi nhớ hợp tác (MOU)",
    "v1.0",
    "2026-11-05",
    "",
  ],
].map(([id, name, number, date, old]) => ({
  id,
  name,
  activeVersion: number,
  updated: date,

  versions: [
    {
      number,
      date,
      note: "Cập nhật cấu hình mẫu",
      fields: defaultFields,
      fixedClauses: initialClauses.filter(
        (item) => item.permission === "locked"
      ),
    },

    ...(old
      ? [
          {
            number: old,
            date: "2026-08-01",
            note: "Phiên bản trước",
            fields: defaultFields.slice(0, 2),
            fixedClauses: initialClauses.slice(0, 1),
          },
        ]
      : []),
  ],
}));

export const initialReminder: ReminderConfig = {
  first: 30,
  second: 15,
  urgent: 7,
  portal: true,
  email: true,
  weekly: true,
};

export const initialAudit: AuditEntry[] = [
  {
    id: "LOG-2026-99412",
    date: "2026-12-26T15:05:12+07:00",
    actor: "ThS. Trần Văn Minh",
    event: "CONTRACT_REVIEW_SUBMIT",
    action: "Chuyển duyệt Ban Giám hiệu",
    target: "HD-2026-0128",
  },
  {
    id: "LOG-2026-99411",
    date: "2026-12-26T11:20:44+07:00",
    actor: MANAGER_NAME,
    event: "REMINDER_UPDATE",
    action: "Cập nhật cấu hình nhắc thời hạn",
    target: "CFG-DEADLINE",
  },
];

export const reportRows: ReportRow[] = [
  {
    year: "2026–2027",
    unit: "Khoa Toán – Tin",
    templateId: "MAU-HD-01",
    total: 76,
    processing: 12,
    approved: 64,
    returned: 5,
    reviewed: 70,
    reviewDays: 126,
    standard: 70,
    expiring: 4,
  },
  {
    year: "2026–2027",
    unit: "Khoa Lý – Hóa",
    templateId: "MAU-HD-02",
    total: 35,
    processing: 7,
    approved: 28,
    returned: 5,
    reviewed: 30,
    reviewDays: 54,
    standard: 32,
    expiring: 2,
  },
  {
    year: "2026–2027",
    unit: "Phòng QT-TB",
    templateId: "MAU-HD-04",
    total: 24,
    processing: 5,
    approved: 19,
    returned: 4,
    reviewed: 22,
    reviewDays: 40,
    standard: 22,
    expiring: 2,
  },
  {
    year: "2026–2027",
    unit: "Phòng Đào tạo",
    templateId: "MAU-HD-03",
    total: 13,
    processing: 3,
    approved: 10,
    returned: 1,
    reviewed: 12,
    reviewDays: 21,
    standard: 11,
    expiring: 1,
  },
  {
    year: "2025–2026",
    unit: "Khoa Toán – Tin",
    templateId: "MAU-HD-01",
    total: 35,
    processing: 3,
    approved: 32,
    returned: 4,
    reviewed: 35,
    reviewDays: 70,
    standard: 31,
    expiring: 0,
  },
];