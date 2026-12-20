import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Box,
  Building2,
  CheckCircle2,
  Clock,
  Code2,
  Cpu,
  Database,
  ExternalLink,
  FileCheck2,
  FileLock2,
  Flag,
  FolderGit2,
  GitBranch,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  Moon,
  Pause,
  Play,
  Printer,
  RotateCcw,
  Scale,
  Server,
  ShieldCheck,
  Sparkles,
  Square,
  Sun,
  Target,
  Users,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { cn } from '@/utils/cn';
import { getSchoolPortalUrl, isLocalDevHost } from '@/utils/portalEnv';

type BlueprintViewMode = '3d' | '2d';
type BlueprintTab = 'roadmap' | 'architecture' | 'workflow';
type MilestoneStatus = 'done' | 'active' | 'upcoming' | 'target';

interface SubTaskItem {
  id: string;
  label: string;
  defaultDone: boolean;
}

interface RoadmapStage {
  step: string;
  id: string;
  title: string;
  subtitle: string;
  timelineTag: string;
  status: MilestoneStatus;
  summary: string;
  deliverable: string;
  codePaths: string[];
  actionLabel?: string;
  actionHref?: string;
  externalAction?: boolean;
  subTasks: SubTaskItem[];
}

interface ArchBlock {
  id: string;
  code: string;
  portBadge: string;
  title: string;
  roleOwner: string;
  tone: MilestoneStatus;
  protocolOut?: string;
  layers: { tag: string; name: string; detail: string }[];
  endpoints: string[];
  dataStores: string[];
  squad: string;
  highlights: string[];
}

const PROGRESS_STORAGE_KEY = 'clm_ued_blueprint_tasks_v1';

const ROADMAP_STAGES: RoadmapStage[] = [
  {
    step: '01',
    id: 'st-01',
    title: 'Phân tích Đề xuất & Quy định HEMIS',
    subtitle: 'Phiếu đề xuất F01–F11 • Kế hoạch 12 tuần • Cô hướng dẫn',
    timelineTag: 'Tuần 1–2 • Đã chốt',
    status: 'done',
    summary:
      'Tổng hợp yêu cầu từ Phiếu đề xuất KH&CN, Báo cáo kế hoạch 3 tháng và buổi làm việc trực tiếp với Cô: tách riêng Cổng Trường PHP, khóa cứng 1 vai trò khi cán bộ đăng nhập, tách Kho Nhân sự độc lập và tuân thủ chuẩn API Bộ GD&ĐT (HEMIS V2.0).',
    deliverable: 'Đặc tả luồng 5 vai trò, 8 trạng thái hợp đồng & quy tắc vắng mặt Ban Giám hiệu.',
    codePaths: ['README.md', 'src/types/clm.ts', 'src/types/dynamic.ts'],
    subTasks: [
      { id: 't1-1', label: 'Chốt 05 vai trò độc lập & ma trận phân quyền F01–F11', defaultDone: true },
      { id: 't1-2', label: 'Chốt quy tắc ủy quyền khi Hiệu trưởng / Phó HT vắng mặt', defaultDone: true },
      { id: 't1-3', label: 'Giải mã luồng OAuth2 Bearer, danh mục, db3 & db16 từ quy_dinh_hemis', defaultDone: true },
    ],
  },
  {
    step: '02',
    id: 'st-02',
    title: 'Chuẩn hóa 03 Mẫu HĐ & Ẩn danh PII',
    subtitle: 'HĐ Lao động • HĐ Thỉnh giảng ISO • HĐ Kinh tế CNTT',
    timelineTag: 'Tuần 3–4 • Hoàn tất',
    status: 'done',
    summary:
      'Chuyển hóa 03 mẫu hợp đồng thực tế của Trường thành biểu mẫu điện tử có điều khoản pháp lý khóa cứng, trường dữ liệu động, xem trước bản in A4 chuẩn thể thức hành chính và xóa sạch 100% tên riêng, CCCD, SĐT, tài khoản thật.',
    deliverable: '03 mẫu chuẩn ẩn danh (MAU-01-HDLD, MAU-02-HDTG, MAU-03-HDKT) + Luồng hợp đồng mẫu đối tác.',
    codePaths: ['src/mock/data.ts', 'src/components/clm/ContractA4Preview.tsx', 'src/pages/CreateContractPage.tsx'],
    actionLabel: 'Xem trình tạo 03 mẫu HĐ',
    actionHref: '/login',
    subTasks: [
      { id: 't2-1', label: 'Mẫu 01: HĐ Lao động chuyên môn, nghiệp vụ (6 Điều • NĐ 111/2022/NĐ-CP)', defaultDone: true },
      { id: 't2-2', label: 'Mẫu 02: HĐ Thỉnh giảng B05.QT.TC-01 (ISO 9001:2015 • B01..B07)', defaultDone: true },
      { id: 't2-3', label: 'Mẫu 03: HĐ Kinh tế dịch vụ/CNTT (10 Điều + Phụ lục 1, 2) & Ẩn danh 100% PII', defaultDone: true },
    ],
  },
  {
    step: '03',
    id: 'st-03',
    title: 'Kho Nhân sự Độc lập & Chuẩn HEMIS',
    subtitle: 'External HR Store (:4001) • CLM Core API (:4000)',
    timelineTag: 'Tuần 4–5 • Hoàn tất',
    status: 'done',
    summary:
      'Xây dựng Kho dữ liệu Giảng viên, Thạc sĩ, Tiến sĩ, Trưởng phòng, BGH nằm tách biệt hoàn toàn. Hỗ trợ dữ liệu tự sinh để chạy thử, nút xóa trắng để Cô nạp dữ liệu thật và khả năng trỏ sang đơn vị bất kỳ qua HR_SOURCE_URL.',
    deliverable: 'Microservice Kho HR :4001 + Adapter đồng bộ /connect/token → getDanhMucHEMIS → db3 & db16.',
    codePaths: ['external-hr-store/server.ts', 'external-hr-store/seedData.ts', 'server/index.ts'],
    subTasks: [
      { id: 't3-1', label: 'API chuẩn HEMIS: /connect/token, getDanhMucHEMIS, _CO_CAU_TO_CHUC, _CANBO_HOSO', defaultDone: true },
      { id: 't3-2', label: 'Cơ chế Sinh mẫu tự động → Xóa trắng → Import JSON nhân sự đơn vị khác', defaultDone: true },
      { id: 't3-3', label: 'Đồng bộ hợp đồng lên cổng db3 (JSON) và db16 (XML ký số DuLieuKySo)', defaultDone: true },
    ],
  },
  {
    step: '04',
    id: 'st-04',
    title: 'Tách 2 Trang: Server Trường & Web CLM',
    subtitle: 'Admin Phân quyền (:8080) ↔ Không gian Hợp đồng (:5173)',
    timelineTag: 'Tuần 5–6 • Hoàn tất',
    status: 'done',
    summary:
      'Tách Server Trường (mô phỏng cổng PHP của Cô) thành trang riêng để Admin phân quyền từng cán bộ và điều chỉnh trạng thái công tác BGH; tối ưu UX Web Hợp đồng với thanh công cụ ghim trên cùng và nút trợ giúp ngữ cảnh (?).',
    deliverable: 'Chạy song song 2 server local (:8080 & :5173), khóa vai trò RBAC và tối ưu toàn diện UX.',
    codePaths: ['php-lms-portal/server.ts', 'src/pages/SchoolPortalPage.tsx', 'src/components/layout/AppShell.tsx'],
    actionLabel: 'Mở trang Server Trường',
    actionHref: '__SCHOOL_PORTAL__',
    externalAction: true,
    subTasks: [
      { id: 't4-1', label: 'Trang Server Trường riêng cho Admin chọn quyền & bật/tắt vắng mặt BGH', defaultDone: true },
      { id: 't4-2', label: 'Đăng nhập SSO mở đúng giao diện vai trò đảm nhiệm & khóa chuyển vai', defaultDone: true },
      { id: 't4-3', label: 'Thanh công cụ ghim cố định trên cùng + Popover dấu hỏi (?) giải thích nghiệp vụ', defaultDone: true },
    ],
  },
  {
    step: '05',
    id: 'st-05',
    title: 'Public GitHub & Cloud Vercel Đa mạng',
    subtitle: 'github.com/weth-filt/clm-ued • clm-ued-sandy.vercel.app',
    timelineTag: 'Tuần 6–7 • Hoàn tất',
    status: 'done',
    summary:
      'Đóng gói mã nguồn sạch lên GitHub công khai và triển khai bản Cloud Demo trên Vercel tích hợp sẵn cả /school-portal lẫn /login đồng bộ trực tiếp đa tab, giúp mọi thành viên ở mạng khác nhau đều truy cập và kiểm thử được ngay.',
    deliverable: 'Repo GitHub công khai + Web Vercel chạy mượt 2 trang không cần bật máy local.',
    codePaths: ['vercel.json', 'src/context/ClmContext.tsx', 'src/utils/portalEnv.ts'],
    actionLabel: 'Mở trang Đăng nhập CLM',
    actionHref: '/login',
    subTasks: [
      { id: 't5-1', label: 'Kiểm tra nghiêm ngặt TypeScript strict & cấu hình SPA Rewrite trên Vercel', defaultDone: true },
      { id: 't5-2', label: 'Đồng bộ đa tab trình duyệt giữa /school-portal và /login trên Cloud', defaultDone: true },
      { id: 't5-3', label: 'Xóa bỏ 2 sơ đồ cũ, tích hợp Bản vẽ Kiến trúc 3D/2D trực tiếp vào hệ thống', defaultDone: true },
    ],
  },
  {
    step: '06',
    id: 'st-06',
    title: 'ĐANG TẠI ĐÂY: Phân công Team & CSDL Bền vững',
    subtitle: 'Chia 4 mảng phát triển • Chuyển JSON Store sang DB thực tế',
    timelineTag: 'Tuần 7–9 • Đang thực hiện',
    status: 'active',
    summary:
      'Nhóm đang ở bước này: sử dụng bản chạy trực tuyến và sơ đồ kiến trúc để phân chia 4 mảng công việc cho các thành viên, rà soát kỹ các ca biên (Ngoại lệ v1.x, OTP hết hạn, chống tự duyệt) và nâng cấp tầng lưu trữ từ JSON sang CSDL quan hệ / tài liệu.',
    deliverable: 'Bảng phân công 4 nhóm + Schema CSDL chính thức + Bộ kiểm thử phân quyền API 401/403.',
    codePaths: ['server/seedClmData.ts', 'src/pages/ReviewDetailPage.tsx', 'src/pages/ApprovalDetailPage.tsx'],
    subTasks: [
      { id: 't6-1', label: 'Chia 4 mảng code cho thành viên qua repo weth-filt/clm-ued & bản Vercel', defaultDone: true },
      { id: 't6-2', label: 'Chuyển lưu trữ server/data/ sang PostgreSQL / MongoDB kèm Migration chuẩn', defaultDone: false },
      { id: 't6-3', label: 'Viết bộ test API tự động kiểm tra chặn tự duyệt & khóa chéo vai trò (403)', defaultDone: false },
    ],
  },
  {
    step: '07',
    id: 'st-07',
    title: 'Nạp Kho Nhân sự Thật & Xuất PDF / Nhắc hạn',
    subtitle: 'Xóa dữ liệu tự sinh • Cô nạp dữ liệu thật • Cron Mốc nghĩa vụ',
    timelineTag: 'Tuần 10–11 • Kế tiếp',
    status: 'upcoming',
    summary:
      'Khi kiểm thử luồng hoàn tất, nhóm bấm "Xóa dữ liệu tự sinh" trên Kho HR độc lập để Cô nạp danh sách Giảng viên, Thạc sĩ, Tiến sĩ thật của Trường; đồng thời kích hoạt dịch vụ gửi OTP email thật và nhắc hạn nghiệm thu/thanh lý tự động.',
    deliverable: 'Kho HR vận hành với dữ liệu chuẩn của Cô + Xuất file PDF A4 ký kết & Email/OTP thực.',
    codePaths: ['src/pages/admin/AdminUsersPage.tsx', 'src/pages/ObligationsPage.tsx', 'php-lms-portal/index.php'],
    subTasks: [
      { id: 't7-1', label: 'Xóa sạch dữ liệu nhân sự tự sinh và nạp gói JSON nhân sự thật do Cô cung cấp', defaultDone: false },
      { id: 't7-2', label: 'Kết nối khối nhúng PHP SSO với môi trường Web Giảng viên thực tế', defaultDone: false },
      { id: 't7-3', label: 'Hoàn thiện worker quét nhắc hạn Mốc nghĩa vụ (F10) & xuất PDF lưu trữ (F07)', defaultDone: false },
    ],
  },
  {
    step: '08',
    id: 'st-08',
    title: 'KẾT QUẢ HOÀN THÀNH: Bàn giao Thí điểm UED',
    subtitle: 'Vận hành khép kín 04 đơn vị • Sẵn sàng mở rộng đa trường',
    timelineTag: 'Tuần 12 • Đích bàn giao',
    status: 'target',
    summary:
      'Đích đến sau khi hoàn thành toàn bộ chuỗi: Hệ thống CLM-UED vận hành chính thức, chuẩn hóa 100% hợp đồng theo mẫu khóa điều khoản, tự động hóa trình duyệt – ủy quyền BGH, lưu vết bất biến SHA-256 và tái sử dụng cho đơn vị khác chỉ bằng cách đổi HR_SOURCE_URL.',
    deliverable: 'Hệ thống CLM-UED hoàn chỉnh + Báo cáo đo lường KPI thực nghiệm & Hồ sơ nghiệm thu đề tài.',
    codePaths: ['src/pages/ReportsPage.tsx', 'src/pages/admin/AdminAuditLogPage.tsx'],
    actionLabel: 'Xem Sổ đăng ký & Báo cáo mẫu',
    actionHref: '/login',
    subTasks: [
      { id: 't8-1', label: '100% hợp đồng điện tử khóa điều khoản pháp lý cố định & kiểm soát phiên bản v1.x', defaultDone: false },
      { id: 't8-2', label: 'Liên thông trơn tru 3 khối: Cổng Trường PHP ↔ CLM-UED ↔ Chuẩn Bộ GD&ĐT HEMIS V2.0', defaultDone: false },
      { id: 't8-3', label: 'Nghiệm thu thí điểm tại 04 đơn vị thuộc Trường ĐH Sư phạm – ĐH Đà Nẵng', defaultDone: false },
    ],
  },
];

const ARCH_BLOCKS: ArchBlock[] = [
  {
    id: 'blk-php',
    code: 'KHỐI 01',
    portBadge: 'LOCAL :8080 • /school-portal',
    title: 'Server Trường (PHP Portal – Admin Cô)',
    roleOwner: 'Admin Trường nắm danh mục nhân sự & cấp quyền',
    tone: 'done',
    protocolOut: 'SSO Launch Token + Khóa Vai Trò',
    squad: 'Mảng 1: Cổng Trường PHP & Tích hợp SSO',
    layers: [
      {
        tag: 'UI ADMIN',
        name: 'Bảng Danh mục Vị trí & Cán bộ Trường',
        detail: 'Hiển thị Hiệu trưởng, Phó HT, Trưởng phòng, Trưởng khoa, Giảng viên, Chuyên viên.',
      },
      {
        tag: 'RBAC ASSIGN',
        name: 'Bộ Gán Quyền Trực tiếp & Công tắc BGH',
        detail: 'Chọn Người tạo / Thẩm định / Người duyệt / Chưa cấp quyền; bật/tắt Có mặt – Vắng mặt.',
      },
      {
        tag: 'SSO BRIDGE',
        name: 'Cầu nối PHP cURL & SSO Redirect',
        detail: 'index.php + api_client.php xin sso_token một lần rồi chuyển thẳng sang Web CLM.',
      },
    ],
    endpoints: ['GET http://localhost:8080', 'POST /portal-api/sso/launch-token', 'PATCH /portal-api/admin/role-assignments/:id'],
    dataStores: ['php-lms-portal/server.ts', 'php-lms-portal/index.php', 'src/pages/SchoolPortalPage.tsx'],
    highlights: [
      'Tách biệt hẳn thành 1 trang Server Trường riêng theo đúng yêu cầu của Cô.',
      'Cô vào với tư cách Admin quản trị hệ thống, không kiêm người tạo hay người duyệt nghiệp vụ.',
    ],
  },
  {
    id: 'blk-clm-ui',
    code: 'KHỐI 02',
    portBadge: 'LOCAL :5173 • Vercel SPA',
    title: 'Web Quản lý Hợp đồng Động (CLM-UED UI)',
    roleOwner: '5 Không gian làm việc khóa cứng theo vai trò',
    tone: 'active',
    protocolOut: 'REST JSON + Header Actor Guard',
    squad: 'Mảng 3 & 4: Frontend React 19 + TypeScript + A4 Engine',
    layers: [
      {
        tag: 'TOP SHELL',
        name: 'Thanh Công cụ Ghim Đỉnh & Trợ giúp (?)',
        detail: 'Cuộn xuống cuối trang vẫn giữ nguyên điều hướng, thông báo, đổi giao diện Sáng/Tối & Đăng xuất 1 chạm.',
      },
      {
        tag: 'A4 & DIFF',
        name: '03 Mẫu HĐ Ẩn danh & Split-View Thẩm định',
        detail: 'Xem trước trang giấy A4 thời gian thực, so sánh thay đổi điều khoản ngoại lệ v1.0 → v1.x.',
      },
      {
        tag: 'OTP PORTAL',
        name: 'Cổng Đối tác Bên B Không Cần Tài Khoản',
        detail: 'Xác thực bằng Mã liên kết (Token) + OTP 6 số; chỉ mở các trường động được phép điền.',
      },
    ],
    endpoints: ['/login', '/contracts/new', '/review/queue', '/approvals', '/partner/verify'],
    dataStores: ['src/context/ClmContext.tsx', 'src/components/clm/ContractA4Preview.tsx', 'sessionStorage + Cloud Sync'],
    highlights: [
      'Tự động nhận diện vai trò đã được Admin cấp từ Server Trường và chặn truy cập chéo (403 RoleGuard).',
      'Hoạt động trơn tru cả khi chạy 2 server local lẫn khi chia sẻ link công khai trên Vercel.',
    ],
  },
  {
    id: 'blk-core-api',
    code: 'KHỐI 03',
    portBadge: 'CORE API :4000',
    title: 'Lõi Điều phối Nghiệp vụ & Bảo mật CLM',
    roleOwner: 'State Machine 8 bước • Ủy quyền BGH • Audit SHA-256',
    tone: 'done',
    protocolOut: 'OAuth2 Bearer → db3 JSON / db16 XML',
    squad: 'Mảng 2: Backend Core Express, RBAC & Audit Log',
    layers: [
      {
        tag: 'GUARD 5 LỚP',
        name: 'Kiểm quyền RBAC & Chặn Tự Phê duyệt',
        detail: 'Kiểm tra Vai trò + Khóa Role + Đơn vị + Ngưỡng ma trận giá trị + Chặn người tạo tự duyệt.',
      },
      {
        tag: 'DELEGATION',
        name: 'Engine Ủy quyền Vắng mặt Ban Giám hiệu',
        detail: 'HT vắng → Phó HT ký thay (ghi dấu ủy quyền); cả 2 cùng vắng → giữ nguyên Chờ phê duyệt.',
      },
      {
        tag: 'IMMUTABLE LOG',
        name: 'Sổ Nhật ký Bất biến & Băm Toàn vẹn SHA-256',
        detail: 'Ghi nhận mọi thay đổi trạng thái, phiên bản ngoại lệ và lịch sử đồng bộ không thể xóa sửa.',
      },
    ],
    endpoints: ['GET /api/clm/bootstrap', 'POST /api/sso/exchange', 'PUT /api/contracts/:id', 'PATCH /api/admin/leadership-status'],
    dataStores: ['contracts', 'templates', 'role_assignments', 'approval_matrix', 'audit_logs'],
    highlights: [
      'Mọi đề nghị sửa điều khoản cố định khi được Thẩm định chấp thuận đều tự sinh phiên bản mới (v1.1, v1.2).',
      'Tự động đóng gói hồ sơ hợp đồng sang định dạng chuẩn Bộ GD&ĐT để đẩy sang Kho HEMIS.',
    ],
  },
  {
    id: 'blk-hemis',
    code: 'KHỐI 04',
    portBadge: 'HEMIS HR STORE :4001',
    title: 'Kho Nhân sự & Hợp đồng Độc lập (HEMIS V2.0)',
    roleOwner: 'Tách rời 100% • Sinh tự động / Xóa / Nạp JSON thật',
    tone: 'target',
    squad: 'Mảng 1 & 2: Kho Dữ liệu Độc lập & Chuẩn Đồng bộ Bộ GD&ĐT',
    layers: [
      {
        tag: 'OAUTH2 & DM',
        name: 'Xác thực /connect/token & Danh mục Dùng chung',
        detail: 'Đồng bộ DM_TRINH_DO, DM_CHUC_VU, DM_LOAI_HOP_DONG qua getDanhMucHEMIS.',
      },
      {
        tag: 'PORTABLE HR',
        name: 'Kho Cán bộ & Cơ cấu Tổ chức Tách rời',
        detail: 'Lưu _CO_CAU_TO_CHUC & _CANBO_HOSO; có thể xóa dữ liệu mẫu hoặc đổi HR_SOURCE_URL sang đơn vị khác.',
      },
      {
        tag: 'DB3 & DB16',
        name: 'Cổng Tiếp nhận Hợp đồng JSON & XML Ký số',
        detail: 'Ghi bảng _CANBO_HOSO_HOPDONG / THINHGIANG (db3) và gói XML <DuLieuKySo> kèm chữ ký (db16).',
      },
    ],
    endpoints: [
      'POST /connect/token',
      'POST /gwdev/danhmuc/v5/:dm/getDanhMucHEMIS',
      'POST .../co_so_giao_duc_input/db3/:donViId/:idKey',
      'POST .../co_so_giao_duc_input/db16/:donViId/:iks/:ph',
    ],
    dataStores: ['_CO_CAU_TO_CHUC', '_CANBO_HOSO', '_CANBO_HOSO_HOPDONG', '_CANBO_HOSO_HOPDONG_THINHGIANG'],
    highlights: [
      'Đáp ứng trọn vẹn bài toán tái sử dụng của Cô: gắn vào trường khác chỉ cần nạp kho HR mới mà không sửa code CLM.',
      'Tuân thủ đúng thứ tự gọi API của cấp trên trong bộ tài liệu quy_dinh_hemis.',
    ],
  },
];

const WORKFLOW_CHAIN = [
  {
    step: 'Bước 1',
    actor: 'Admin Trường (Cô)',
    where: 'Server Trường (:8080 / /school-portal)',
    title: 'Quản lý Kho HR & Gán quyền',
    detail: 'Kiểm tra danh sách Giảng viên/ThS/TS/Trưởng phòng từ Kho HR độc lập; gán quyền Người tạo, Thẩm định, Người duyệt và cập nhật trạng thái Có mặt/Vắng mặt của BGH.',
    badge: 'Khởi nguồn phân quyền',
  },
  {
    step: 'Bước 2',
    actor: 'Cán bộ / Giảng viên',
    where: 'SSO → Web Hợp đồng (:5173)',
    title: 'Đăng nhập & Khóa cứng Vai trò',
    detail: 'Truy cập từ cổng trường sang Web CLM; hệ thống tự động mở đúng không gian vai trò được phân công và khóa toàn bộ chức năng của vai trò khác.',
    badge: 'Role Lock 403',
  },
  {
    step: 'Bước 3',
    actor: 'Người tạo & Đối tác Bên B',
    where: 'Trình soạn thảo A4 & Cổng OTP',
    title: 'Khởi tạo từ 03 Mẫu ẩn danh & Mời OTP',
    detail: 'Chọn 1 trong 03 mẫu chuẩn (hoặc đính kèm mẫu đối tác), phát hành Link + OTP 6 số để Bên B tự điền trường cấp phép hoặc gửi Đề nghị ngoại lệ nếu xin sửa điều khoản khóa.',
    badge: 'Khóa điều khoản cố định',
  },
  {
    step: 'Bước 4',
    actor: 'Bộ phận Thẩm định',
    where: 'Pháp chế & Kế hoạch - Tài chính',
    title: 'Rà soát Split-View & Sinh phiên bản v1.x',
    detail: 'Đối chiếu dữ liệu động (MST, STK, số tiền bằng chữ) với bản xem trước A4. Nếu chấp nhận ngoại lệ, hệ thống tự nâng phiên bản v1.1/v1.2 kèm bảng so sánh Diff.',
    badge: 'Kiểm soát rủi ro pháp lý',
  },
  {
    step: 'Bước 5',
    actor: 'Ban Giám hiệu (Người duyệt)',
    where: 'Hàng đợi Phê duyệt & Ma trận giá trị',
    title: 'Phê duyệt theo Phân cấp & Quy tắc Vắng mặt',
    detail: 'Chặn tự duyệt nếu trùng Người tạo. Tự động xét trạng thái công tác của Hiệu trưởng & Phó Hiệu trưởng để mở quyền ký chuẩn, ký thay ủy quyền hoặc giữ chờ duyệt.',
    badge: 'Ủy quyền linh động',
  },
  {
    step: 'Bước 6',
    actor: 'Hệ thống CLM & Kho HEMIS',
    where: 'Sổ đăng ký • Mốc nghĩa vụ • Cổng HEMIS',
    title: 'Ký kết, Theo dõi Nghĩa vụ & Đồng bộ db3/db16',
    detail: 'Ghi sổ đăng ký chính thức, theo dõi mốc nghiệm thu – thanh toán – thanh lý, lưu vết SHA-256 và đẩy dữ liệu hợp đồng lên Kho HEMIS V2.0 qua db3 (JSON) & db16 (XML ký số).',
    badge: 'Đầu ra hoàn chỉnh',
  },
];

function loadSavedTaskChecks(): Record<string, boolean> {
  const defaults: Record<string, boolean> = {};
  for (const st of ROADMAP_STAGES) {
    for (const sub of st.subTasks) {
      defaults[sub.id] = sub.defaultDone;
    }
  }
  try {
    const raw = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Record<string, boolean>;
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

function HorizontalConnector({
  variant,
  is3d,
}: {
  variant: 'done' | 'active' | 'upcoming';
  is3d: boolean;
}) {
  const strokeColor =
    variant === 'done'
      ? '#059669'
      : variant === 'active'
        ? '#2563eb'
        : '#94a3b8';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'hidden lg:flex items-center justify-center shrink-0 w-10 xl:w-12 select-none',
        is3d && 'translate-y-[-2px]',
      )}
    >
      <svg viewBox="0 0 56 28" className="w-full h-7 overflow-visible">
        {/* Base rail */}
        <line
          x1="2"
          y1="14"
          x2="48"
          y2="14"
          stroke={strokeColor}
          strokeOpacity={variant === 'upcoming' ? 0.35 : 0.25}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Animated signal line */}
        <line
          x1="2"
          y1="14"
          x2="46"
          y2="14"
          stroke={strokeColor}
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeDasharray={variant === 'upcoming' ? '4 5' : undefined}
          className={variant !== 'upcoming' ? 'bp-signal-flow' : undefined}
        />
        {/* Left port */}
        <circle cx="3" cy="14" r="3.2" fill={strokeColor} />
        {/* Right arrowhead */}
        <polygon points="44,8.5 54,14 44,19.5" fill={strokeColor} />
      </svg>
    </div>
  );
}

export function ArchitectureBlueprintPage() {
  const {
    users,
    contracts,
    templates,
    auditLogs,
    hemisSyncLogs,
    leadershipStatus,
    theme,
    toggleTheme,
  } = useClm();

  const [viewMode, setViewMode] = useState<BlueprintViewMode>('3d');
  const [activeTab, setActiveTab] = useState<BlueprintTab>('roadmap');
  const [selectedStageId, setSelectedStageId] = useState<string>('st-06');
  const [selectedBlockId, setSelectedBlockId] = useState<string>('blk-php');
  const [autoPlaying, setAutoPlaying] = useState<boolean>(false);
  const [taskChecks, setTaskChecks] = useState<Record<string, boolean>>(() => loadSavedTaskChecks());

  const schoolPortalUrl = getSchoolPortalUrl();
  const isLocal = isLocalDevHost();
  const is3d = viewMode === '3d';

  const internalStaffCount = useMemo(
    () => users.filter((u) => u.role !== 'partner').length,
    [users],
  );

  // Compute live progress percentage from tickable sub-tasks
  const progressStats = useMemo(() => {
    let totalTasks = 0;
    let doneTasks = 0;
    const stagePercentMap: Record<string, number> = {};

    for (const st of ROADMAP_STAGES) {
      const count = st.subTasks.length;
      const completed = st.subTasks.filter((t) => Boolean(taskChecks[t.id])).length;
      totalTasks += count;
      doneTasks += completed;
      stagePercentMap[st.id] = count > 0 ? Math.round((completed / count) * 100) : 100;
    }

    const overallPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 75;
    return { totalTasks, doneTasks, overallPercent, stagePercentMap };
  }, [taskChecks]);

  const toggleSubTask = (taskId: string) => {
    setTaskChecks((prev) => {
      const next = { ...prev, [taskId]: !prev[taskId] };
      try {
        localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore quota errors
      }
      return next;
    });
  };

  const resetProgressDefaults = () => {
    try {
      localStorage.removeItem(PROGRESS_STORAGE_KEY);
    } catch {
      // Ignore
    }
    setTaskChecks(loadSavedTaskChecks());
  };

  // Auto-play chained walkthrough across nodes 01 -> 08 (or blocks 01 -> 04)
  useEffect(() => {
    if (!autoPlaying) return;
    const timer = window.setInterval(() => {
      if (activeTab === 'roadmap') {
        setSelectedStageId((prev) => {
          const idx = ROADMAP_STAGES.findIndex((s) => s.id === prev);
          const nextIdx = (idx + 1) % ROADMAP_STAGES.length;
          return ROADMAP_STAGES[nextIdx].id;
        });
      } else if (activeTab === 'architecture') {
        setSelectedBlockId((prev) => {
          const idx = ARCH_BLOCKS.findIndex((b) => b.id === prev);
          const nextIdx = (idx + 1) % ARCH_BLOCKS.length;
          return ARCH_BLOCKS[nextIdx].id;
        });
      }
    }, 2400);
    return () => window.clearInterval(timer);
  }, [autoPlaying, activeTab]);

  const selectedStage = useMemo(
    () => ROADMAP_STAGES.find((s) => s.id === selectedStageId) ?? ROADMAP_STAGES[5],
    [selectedStageId],
  );

  const selectedBlock = useMemo(
    () => ARCH_BLOCKS.find((b) => b.id === selectedBlockId) ?? ARCH_BLOCKS[0],
    [selectedBlockId],
  );

  const firstRowStages = ROADMAP_STAGES.slice(0, 4);
  const secondRowStages = ROADMAP_STAGES.slice(4, 8);

  const renderStageCard = (stage: RoadmapStage) => {
    const isSelected = stage.id === selectedStage.id;
    const pct = progressStats.stagePercentMap[stage.id] ?? 0;
    const effectiveTone: MilestoneStatus =
      stage.status === 'target'
        ? 'target'
        : stage.status === 'active'
          ? 'active'
          : pct === 100
            ? 'done'
            : 'upcoming';

    return (
      <button
        key={stage.id}
        type="button"
        onClick={() => {
          setAutoPlaying(false);
          setSelectedStageId(stage.id);
        }}
        data-tone={effectiveTone}
        data-selected={isSelected}
        className={cn(
          'group relative flex w-full flex-col justify-between rounded-2xl border p-4 text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer',
          is3d ? 'bp-card-3d' : 'bp-card-2d',
          effectiveTone === 'done' &&
            'border-emerald-300/90 bg-surface dark:border-emerald-800/90',
          effectiveTone === 'active' &&
            'border-2 border-primary bg-primary-subtle/45 dark:border-primary dark:bg-primary-subtle/35',
          effectiveTone === 'upcoming' &&
            'border-dashed border-line-strong bg-surface/95',
          effectiveTone === 'target' &&
            'border-amber-400/90 bg-amber-50/45 dark:border-amber-700 dark:bg-amber-950/25',
          isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-canvas',
        )}
      >
        {/* Top Row: Step Number Node + Status Badge */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  'relative inline-flex h-8 w-8 items-center justify-center rounded-xl font-mono text-xs font-extrabold tabular-nums',
                  effectiveTone === 'done' &&
                    'bg-emerald-600 text-white',
                  effectiveTone === 'active' &&
                    'bg-primary text-primary-foreground',
                  effectiveTone === 'upcoming' &&
                    'border border-line-strong bg-subtle text-ink-secondary',
                  effectiveTone === 'target' &&
                    'bg-amber-600 text-white',
                )}
              >
                {effectiveTone === 'active' && (
                  <span
                    aria-hidden="true"
                    className="bp-beacon-ring absolute inset-0 rounded-xl bg-primary/55"
                  />
                )}
                <span className="relative">{stage.step}</span>
              </span>

              <span className="text-[11px] font-semibold text-ink-muted">
                {stage.timelineTag}
              </span>
            </div>

            {effectiveTone === 'done' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                Xong {pct}%
              </span>
            )}
            {effectiveTone === 'active' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-primary-foreground">
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                Đang ở đây • {pct}%
              </span>
            )}
            {effectiveTone === 'upcoming' && (
              <span className="inline-flex items-center gap-1 rounded-full border border-line bg-subtle px-2 py-0.5 text-[10px] font-semibold text-ink-secondary">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Kế tiếp
              </span>
            )}
            {effectiveTone === 'target' && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                <Flag className="h-3 w-3" aria-hidden="true" />
                Đích hoàn thành
              </span>
            )}
          </div>

          <h3 className="mt-3 text-sm font-bold leading-snug text-ink group-hover:text-primary transition-colors">
            {stage.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
            {stage.subtitle}
          </p>
        </div>

        {/* Bottom Progress Mini-Bar */}
        <div className="mt-4 space-y-1.5 border-t border-line/80 pt-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-ink-muted">
              {stage.subTasks.filter((t) => Boolean(taskChecks[t.id])).length}/{stage.subTasks.length} hạng mục
            </span>
            <span className="font-semibold text-primary">Chi tiết ↗</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-subtle">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-300',
                effectiveTone === 'done' && 'bg-emerald-600',
                effectiveTone === 'active' && 'bg-primary',
                effectiveTone === 'upcoming' && 'bg-slate-400',
                effectiveTone === 'target' && 'bg-amber-500',
              )}
              style={{ width: `${Math.max(pct, stage.status === 'target' && pct === 0 ? 12 : pct)}%` }}
            />
          </div>
        </div>
      </button>
    );
  };

  return (
    <div className="bp-drafting-board flex min-h-screen flex-col text-ink">
      {/* Sticky Top Command Bar */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 shadow-2xs backdrop-blur print:hidden">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-2 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
              <Layers className="h-4 w-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight text-ink">
                CLM – UED • Bản vẽ Kiến trúc & Tiến trình Nối tiếp
              </span>
            </div>
            <HelpPopover title="Hướng dẫn đọc Bản vẽ 3D/2D & Tiến trình" align="start">
              <p>
                • <strong>Chuyển đổi 3D / 2D:</strong> Chế độ <strong>3D Nổi khối</strong> tạo chiều sâu kiến trúc phân
                tầng; chế độ <strong>2D Bản vẽ phẳng</strong> tối ưu khi chụp ảnh chèn báo cáo Word/Slide hoặc in PDF.
              </p>
              <p>
                • <strong>Theo dõi làm tới đâu:</strong> Các chặng màu xanh lá đã hoàn thành 100%, nối mạch trực tiếp tới{' '}
                <strong>Chặng 06 (Đang ở đây)</strong> và phóng chiếu tới <strong>Chặng 08 (Kết quả bàn giao)</strong>.
              </p>
              <p>
                • Bạn có thể tích chọn từng hạng mục con bên dưới để cập nhật phần trăm tiến độ thực tế của nhóm.
              </p>
            </HelpPopover>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* 3D / 2D View Switcher */}
            <div
              role="group"
              aria-label="Chế độ hiển thị 3D hoặc 2D"
              className="inline-flex items-center rounded-lg border border-line bg-subtle p-0.5 text-xs"
            >
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                aria-pressed={viewMode === '3d'}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer',
                  viewMode === '3d'
                    ? 'bg-primary text-primary-foreground shadow-2xs'
                    : 'text-ink-secondary hover:text-ink',
                )}
              >
                <Box className="h-3.5 w-3.5" aria-hidden="true" />
                <span>3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('2d')}
                aria-pressed={viewMode === '2d'}
                className={cn(
                  'inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold transition-colors cursor-pointer',
                  viewMode === '2d'
                    ? 'bg-primary text-primary-foreground shadow-2xs'
                    : 'text-ink-secondary hover:text-ink',
                )}
              >
                <Square className="h-3 w-3" aria-hidden="true" />
                <span>2D</span>
              </button>
            </div>

            {/* Auto-run Chained Flow */}
            <button
              type="button"
              onClick={() => setAutoPlaying((p) => !p)}
              className={cn(
                'inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors cursor-pointer',
                autoPlaying
                  ? 'border-amber-400 bg-amber-50 text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200'
                  : 'border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink',
              )}
            >
              {autoPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden md:inline">Dừng chạy mạch</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span className="hidden md:inline">Chạy mạch nối tiếp</span>
                </>
              )}
            </button>

            {/* Direct Links to the 2 Web Portals */}
            <a
              href={schoolPortalUrl}
              target={isLocal ? '_blank' : undefined}
              rel={isLocal ? 'noreferrer' : undefined}
              className="hidden h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:bg-subtle sm:inline-flex"
            >
              <span>Server Trường</span>
              <ExternalLink className="h-3 w-3 text-primary" aria-hidden="true" />
            </a>

            <Link
              to="/login"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Web Hợp đồng</span>
            </Link>

            <button
              type="button"
              onClick={() => window.print()}
              aria-label="In hoặc xuất PDF bản vẽ"
              title="In / Xuất PDF"
              className="hidden h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink sm:flex cursor-pointer"
            >
              <Printer className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Đổi giao diện Sáng / Tối"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1400px] flex-1 space-y-6 px-4 py-6 sm:px-6">
        {/* Hero Progress Overview & Live System Metrics */}
        <section className="rounded-2xl border border-line bg-surface/95 p-5 shadow-xs backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary-subtle px-3 py-0.5 text-xs font-bold text-primary">
                  <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                  Đang ở Chặng 06 / 08 • Đã hoàn tất 05 chặng nền tảng & triển khai Cloud
                </span>
                <span className="rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                  Tiến độ tổng thể: {progressStats.overallPercent}% ({progressStats.doneTasks}/{progressStats.totalTasks} đầu việc)
                </span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Bản đồ Kiến trúc Tổng thể, Luồng Nối tiếp & Đích Hoàn thành Hệ thống CLM – UED
              </h1>
              <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Hợp nhất toàn bộ đặc tả từ <strong>Phiếu đề xuất F01–F11</strong>, <strong>Kế hoạch 12 tuần</strong>,{' '}
                <strong>03 mẫu hợp đồng chuẩn ẩn danh</strong> và <strong>quy định API HEMIS V2.0</strong> của Cô hướng dẫn
                trên một bản vẽ 3D/2D duy nhất để cả nhóm theo dõi tiến độ và phân công phát triển.
              </p>
            </div>

            {/* Live Connected Telemetry Pills */}
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:w-[460px] shrink-0">
              <div className="rounded-xl border border-line bg-subtle/50 p-3">
                <p className="text-[11px] font-medium text-ink-secondary">Mẫu HĐ chuẩn</p>
                <p className="mt-1 text-lg font-extrabold text-primary tabular-nums">{templates.length} mẫu</p>
                <p className="text-[10px] text-ink-muted">100% ẩn danh PII</p>
              </div>
              <div className="rounded-xl border border-line bg-subtle/50 p-3">
                <p className="text-[11px] font-medium text-ink-secondary">Kho HR độc lập</p>
                <p className="mt-1 text-lg font-extrabold text-ink tabular-nums">{internalStaffCount} vị trí</p>
                <p className="text-[10px] text-ink-muted">Chuẩn HEMIS V2.0</p>
              </div>
              <div className="rounded-xl border border-line bg-subtle/50 p-3">
                <p className="text-[11px] font-medium text-ink-secondary">Hồ sơ đang chạy</p>
                <p className="mt-1 text-lg font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {contracts.length} HĐ
                </p>
                <p className="text-[10px] text-ink-muted">{auditLogs.length} bản ghi SHA-256</p>
              </div>
              <div className="rounded-xl border border-line bg-subtle/50 p-3">
                <p className="text-[11px] font-medium text-ink-secondary">Trạng thái BGH</p>
                <p className="mt-1 text-xs font-bold text-ink">
                  HT: {leadershipStatus.principalAvailable ? 'Có mặt' : 'Vắng'}
                </p>
                <p className="mt-0.5 text-[11px] text-ink-secondary">
                  PHT: {leadershipStatus.vicePrincipalAvailable ? 'Có mặt' : 'Vắng'} • Sync: {hemisSyncLogs.length}
                </p>
              </div>
            </div>
          </div>

          {/* Master Segmented Progress Rail */}
          <div className="mt-4 space-y-1.5">
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-600 via-primary to-amber-500 transition-all duration-500"
                style={{ width: `${progressStats.overallPercent}%` }}
              />
            </div>
          </div>
        </section>

        {/* Primary Diagram Switcher Tabs */}
        <nav
          aria-label="Chuyển đổi mạch sơ đồ"
          className="flex flex-wrap items-center justify-between gap-3"
        >
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl border border-line bg-surface p-1.5 shadow-2xs">
            {(
              [
                ['roadmap', '1. Mạch Tiến trình Nối tiếp & Kết quả (01 ➔ 08)', GitBranch],
                ['architecture', '2. Kiến trúc 3D/2D Liên thông 4 Khối (:8080 ➔ :4001)', Server],
                ['workflow', '3. Luồng Nghiệp vụ Hợp đồng & Phân công Nhóm', Scale],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setAutoPlaying(false);
                  setActiveTab(key);
                }}
                className={cn(
                  'inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer',
                  activeTab === key
                    ? 'bg-primary text-primary-foreground shadow-xs'
                    : 'text-ink-secondary hover:bg-subtle hover:text-ink',
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {activeTab === 'roadmap' && (
            <button
              type="button"
              onClick={resetProgressDefaults}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Khôi phục mốc mặc định</span>
            </button>
          )}
        </nav>

        {/* ===================================================================
            TAB 1: CHAINED SEQUENTIAL PROGRESS PIPELINE (01 -> 02 -> ... -> 08)
            =================================================================== */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            {/* 3D / 2D Connected Circuit Stage */}
            <div className={cn('rounded-3xl border border-line bg-surface/75 p-4 sm:p-6 backdrop-blur', is3d && 'bp-stage-3d')}>
              <div className={cn(is3d ? 'bp-plane-3d' : 'bp-plane-2d')}>
                {/* Row 1: Stage 01 -> 02 -> 03 -> 04 */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
                  {firstRowStages.map((stage, idx) => (
                    <React.Fragment key={stage.id}>
                      <div className="flex-1 min-w-0">{renderStageCard(stage)}</div>
                      {idx < firstRowStages.length - 1 && (
                        <HorizontalConnector variant="done" is3d={is3d} />
                      )}
                    </React.Fragment>
                  ))}
                </div>

                {/* Serpentine Step-Down Conduit from Stage 04 (Right) -> Stage 05 (Left) */}
                <div aria-hidden="true" className="hidden lg:block my-2">
                  <svg viewBox="0 0 1200 68" className="w-full h-16 overflow-visible">
                    <path
                      d="M 1065 2 L 1065 34 Q 1065 44 1055 44 L 145 44 Q 135 44 135 54 L 135 64"
                      fill="none"
                      stroke="#059669"
                      strokeOpacity="0.22"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 1065 2 L 1065 34 Q 1065 44 1055 44 L 145 44 Q 135 44 135 54 L 135 64"
                      fill="none"
                      stroke="#059669"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      className="bp-signal-flow"
                    />
                    <circle cx="1065" cy="3" r="4" fill="#059669" />
                    <polygon points="129.5,58 135,68 140.5,58" fill="#059669" />
                    <rect
                      x="430"
                      y="31"
                      width="340"
                      height="24"
                      rx="12"
                      className="fill-surface stroke-emerald-500/50"
                      strokeWidth="1.2"
                    />
                    <text
                      x="600"
                      y="46.5"
                      textAnchor="middle"
                      className="fill-emerald-700 dark:fill-emerald-300 text-[11px] font-bold"
                    >
                      Hoàn tất 04 chặng lõi → Nối tiếp lên GitHub, Vercel & Bàn giao
                    </text>
                  </svg>
                </div>

                {/* Mobile vertical connector between 04 and 05 */}
                <div aria-hidden="true" className="flex justify-center py-2 lg:hidden">
                  <div className="h-6 w-0.5 bg-emerald-600" />
                </div>

                {/* Row 2: Stage 05 -> 06 (CURRENT) -> 07 (NEXT) -> 08 (FINAL OUTCOME) */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
                  {secondRowStages.map((stage, idx) => (
                    <React.Fragment key={stage.id}>
                      <div className="flex-1 min-w-0">{renderStageCard(stage)}</div>
                      {idx < secondRowStages.length - 1 && (
                        <HorizontalConnector
                          variant={idx === 0 ? 'active' : 'upcoming'}
                          is3d={is3d}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Selected Milestone Deep-Dive Cockpit */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3.5 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-lg bg-primary px-2.5 py-1 font-mono text-xs font-extrabold text-primary-foreground">
                      CHẶNG {selectedStage.step} / 08
                    </span>
                    <span className="text-xs font-semibold text-ink-secondary">
                      {selectedStage.timelineTag}
                    </span>
                    {selectedStage.status === 'active' && (
                      <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900 dark:bg-amber-950 dark:text-amber-300">
                        Vị trí nhóm đang thực hiện
                      </span>
                    )}
                    {selectedStage.status === 'target' && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
                        Kết quả đầu ra cuối cùng
                      </span>
                    )}
                  </div>

                  <h2 className="text-lg font-bold text-ink sm:text-xl">{selectedStage.title}</h2>
                  <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                    {selectedStage.summary}
                  </p>

                  <div className="rounded-xl border border-primary/25 bg-primary-subtle/40 p-3.5 text-xs">
                    <p className="font-bold text-primary">Sản phẩm / Kết quả bàn giao của chặng này:</p>
                    <p className="mt-1 text-ink">{selectedStage.deliverable}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {selectedStage.codePaths.map((p) => (
                      <span
                        key={p}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-subtle px-2.5 py-1 font-mono text-[11px] font-medium text-ink-secondary"
                      >
                        <FolderGit2 className="h-3 w-3 text-primary" aria-hidden="true" />
                        {p}
                      </span>
                    ))}

                    {selectedStage.actionLabel && selectedStage.actionHref && (
                      selectedStage.actionHref === '__SCHOOL_PORTAL__' ? (
                        <a
                          href={schoolPortalUrl}
                          target={isLocal ? '_blank' : undefined}
                          rel={isLocal ? 'noreferrer' : undefined}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                        >
                          <span>{selectedStage.actionLabel}</span>
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <Link
                          to={selectedStage.actionHref}
                          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground hover:opacity-90"
                        >
                          <span>{selectedStage.actionLabel}</span>
                          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                      )
                    )}
                  </div>
                </div>

                {/* Right Column: Interactive Sub-Tasks Checklist */}
                <div className="rounded-xl border border-line bg-subtle/35 p-4 lg:col-span-5">
                  <div className="flex items-center justify-between border-b border-line pb-2.5">
                    <p className="text-xs font-bold text-ink">
                      Checklist hạng mục Chặng {selectedStage.step} (Tích để cập nhật tiến độ)
                    </p>
                    <span className="font-mono text-xs font-extrabold text-primary tabular-nums">
                      {progressStats.stagePercentMap[selectedStage.id]}%
                    </span>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {selectedStage.subTasks.map((task) => {
                      const checked = Boolean(taskChecks[task.id]);
                      return (
                        <label
                          key={task.id}
                          className={cn(
                            'flex items-start gap-2.5 rounded-xl border p-3 text-xs transition-colors cursor-pointer',
                            checked
                              ? 'border-emerald-300/80 bg-emerald-50/55 dark:border-emerald-900 dark:bg-emerald-950/25'
                              : 'border-line bg-surface hover:border-primary/40',
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSubTask(task.id)}
                            className="mt-0.5 h-4 w-4 rounded border-line text-primary focus:ring-primary cursor-pointer"
                          />
                          <span className={cn('leading-relaxed', checked ? 'font-medium text-ink' : 'text-ink-secondary')}>
                            {task.label}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================
            TAB 2: 3D/2D 4-BLOCK INTERCONNECTED SYSTEM ARCHITECTURE
            =================================================================== */}
        {activeTab === 'architecture' && (
          <div className="space-y-6">
            <div className={cn('rounded-3xl border border-line bg-surface/75 p-4 sm:p-6 backdrop-blur', is3d && 'bp-stage-3d')}>
              <div className={cn(is3d ? 'bp-plane-3d' : 'bp-plane-2d')}>
                {/* 4 Horizontally Connected 3D Architectural Towers */}
                <div className="flex flex-col gap-4 lg:flex-row lg:items-stretch lg:gap-0">
                  {ARCH_BLOCKS.map((blk, idx) => {
                    const isSelected = blk.id === selectedBlock.id;
                    return (
                      <React.Fragment key={blk.id}>
                        <div className="flex-1 min-w-0">
                          <button
                            type="button"
                            onClick={() => {
                              setAutoPlaying(false);
                              setSelectedBlockId(blk.id);
                            }}
                            data-tone={blk.tone}
                            data-selected={isSelected}
                            className={cn(
                              'flex h-full w-full flex-col justify-between rounded-2xl border bg-surface p-4 text-left focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer',
                              is3d ? 'bp-card-3d' : 'bp-card-2d',
                              blk.tone === 'done' && 'border-emerald-300 dark:border-emerald-800',
                              blk.tone === 'active' && 'border-2 border-primary',
                              blk.tone === 'target' && 'border-amber-400 dark:border-amber-700',
                              isSelected && 'ring-2 ring-primary ring-offset-2 ring-offset-canvas',
                            )}
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="rounded-md bg-primary px-2 py-0.5 font-mono text-[10px] font-extrabold text-primary-foreground">
                                  {blk.code}
                                </span>
                                <span className="rounded-md border border-line bg-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink-secondary">
                                  {blk.portBadge}
                                </span>
                              </div>

                              <h3 className="mt-2.5 text-sm font-bold text-ink">{blk.title}</h3>
                              <p className="mt-0.5 text-[11px] font-medium text-primary">{blk.roleOwner}</p>

                              {/* 3 Stacked 3D Internal Slabs */}
                              <div className="mt-3.5 space-y-2">
                                {blk.layers.map((ly) => (
                                  <div
                                    key={ly.tag}
                                    className="rounded-xl border border-line bg-subtle/55 p-2.5 text-xs"
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className="font-bold text-ink">{ly.name}</span>
                                      <span className="shrink-0 rounded bg-surface px-1.5 py-0.5 font-mono text-[9px] font-bold text-primary border border-line">
                                        {ly.tag}
                                      </span>
                                    </div>
                                    <p className="mt-1 text-[11px] leading-relaxed text-ink-secondary">
                                      {ly.detail}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {blk.protocolOut && (
                              <div className="mt-3 border-t border-line pt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                                Đầu ra nối tiếp: {blk.protocolOut} →
                              </div>
                            )}
                          </button>
                        </div>

                        {idx < ARCH_BLOCKS.length - 1 && (
                          <HorizontalConnector variant={idx === 1 ? 'active' : 'done'} is3d={is3d} />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>

                {/* External Partner OTP Side-Channel Bar Connected to Block 02 & 03 */}
                <div className="mt-5 flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-300 bg-indigo-50/60 p-4 sm:flex-row sm:items-center dark:border-indigo-800 dark:bg-indigo-950/35">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                      <KeyRound className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <div className="text-xs">
                      <p className="font-bold text-ink">
                        Kênh song song: Cổng Đối tác / Giảng viên Thỉnh giảng ngoài trường (Bên B)
                      </p>
                      <p className="mt-0.5 text-ink-secondary">
                        Kết nối trực tiếp vào <strong>Khối 02 (/partner/verify)</strong> &{' '}
                        <strong>Khối 03 (OTP Gate)</strong> bằng Mã liên kết mời + OTP 6 số — không cần cấp tài khoản trong
                        Kho Nhân sự nội bộ của Trường.
                      </p>
                    </div>
                  </div>
                  <span className="rounded-lg border border-indigo-300 bg-surface px-2.5 py-1 font-mono text-[11px] font-bold text-indigo-700 dark:border-indigo-700 dark:text-indigo-300">
                    Token + 6-Digit OTP • Trường cấp phép
                  </span>
                </div>
              </div>
            </div>

            {/* Selected Architecture Block Inspector */}
            <section className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-primary px-2.5 py-1 font-mono text-xs font-extrabold text-primary-foreground">
                      {selectedBlock.code}
                    </span>
                    <span className="text-xs font-bold text-primary">{selectedBlock.squad}</span>
                  </div>
                  <h2 className="text-lg font-bold text-ink">{selectedBlock.title}</h2>
                  <ul className="space-y-2 text-xs text-ink-secondary">
                    {selectedBlock.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2 leading-relaxed">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2.5 lg:col-span-4">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Cpu className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Giao thức & Endpoint chính
                  </p>
                  <div className="space-y-1.5">
                    {selectedBlock.endpoints.map((ep) => (
                      <div
                        key={ep}
                        className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 font-mono text-[11px] text-ink"
                      >
                        {ep}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5 lg:col-span-3">
                  <p className="flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Database className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Bảng dữ liệu / Tệp nguồn
                  </p>
                  <div className="space-y-1.5">
                    {selectedBlock.dataStores.map((ds) => (
                      <div
                        key={ds}
                        className="rounded-lg border border-line bg-subtle/60 px-3 py-1.5 font-mono text-[11px] text-ink-secondary"
                      >
                        {ds}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ===================================================================
            TAB 3: OPERATIONAL WORKFLOW CHAIN, BGH DELEGATION & TARGET OUTCOME
            =================================================================== */}
        {activeTab === 'workflow' && (
          <div className="space-y-6">
            {/* 6-Step Chained Operational Workflow */}
            <section className={cn('rounded-3xl border border-line bg-surface/80 p-5 sm:p-6', is3d && 'bp-stage-3d')}>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-ink sm:text-lg">
                    Chuỗi Nối tiếp Vòng đời Hợp đồng (Bước 1 ➔ Bước 6)
                  </h2>
                  <p className="text-xs text-ink-secondary">
                    Mỗi bước hoàn tất sẽ kích hoạt chốt kiểm quyền và mở khóa bước kế tiếp trong chuỗi xử lý.
                  </p>
                </div>
              </div>

              <div className={cn('grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3', is3d ? 'bp-plane-3d' : 'bp-plane-2d')}>
                {WORKFLOW_CHAIN.map((item, index) => (
                  <div
                    key={item.step}
                    data-tone={index < 4 ? 'done' : index === 4 ? 'active' : 'target'}
                    className={cn(
                      'flex flex-col justify-between rounded-2xl border border-line bg-surface p-4',
                      is3d ? 'bp-card-3d' : 'bp-card-2d',
                    )}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-primary px-2.5 py-0.5 font-mono text-xs font-extrabold text-primary-foreground">
                          {item.step}
                        </span>
                        <span className="rounded-full border border-line bg-subtle px-2.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                          {item.badge}
                        </span>
                      </div>
                      <h3 className="mt-3 text-sm font-bold text-ink">{item.title}</h3>
                      <p className="mt-0.5 text-[11px] font-semibold text-primary">
                        {item.actor} • {item.where}
                      </p>
                      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{item.detail}</p>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-line pt-2 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      <span>{index < WORKFLOW_CHAIN.length - 1 ? `Nối tiếp sang Bước ${index + 2}` : 'Hoàn tất & Lưu trữ bất biến'}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 3-Branch Leadership Absence Rule + Final Completion Outcome Comparison */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: 3-Branch Leadership Absence Matrix */}
              <section className="rounded-2xl border border-line bg-surface p-5 lg:col-span-5 space-y-3.5">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="text-base font-bold text-ink">
                    3 Nhánh Quy tắc Vắng mặt Ban Giám hiệu
                  </h2>
                </div>
                <p className="text-xs text-ink-secondary">
                  Điều khiển trực tiếp từ công tắc trên <strong>Server Trường (/school-portal)</strong>:
                </p>

                <div className="space-y-2.5 text-xs">
                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/60 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/30">
                    <p className="font-bold text-emerald-900 dark:text-emerald-200">
                      Nhánh 1: Hiệu trưởng Đang có mặt
                    </p>
                    <p className="mt-1 text-emerald-800 dark:text-emerald-300">
                      Định tuyến chuẩn theo Ma trận giá trị hợp đồng; chặn cứng nếu Người duyệt trùng với Người tạo hồ sơ.
                    </p>
                  </div>

                  <div className="rounded-xl border border-blue-300 bg-blue-50/60 p-3.5 dark:border-blue-900 dark:bg-blue-950/30">
                    <p className="font-bold text-blue-900 dark:text-blue-200">
                      Nhánh 2: Hiệu trưởng Vắng mặt • Phó Hiệu trưởng Có mặt
                    </p>
                    <p className="mt-1 text-blue-800 dark:text-blue-300">
                      Tự động kích hoạt ủy quyền cho Phó Hiệu trưởng ký duyệt thay và ghi nhãn{' '}
                      <em>[Ủy quyền: Ký thay Hiệu trưởng vắng mặt]</em> vào Audit Log SHA-256.
                    </p>
                  </div>

                  <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-3.5 dark:border-amber-800 dark:bg-amber-950/30">
                    <p className="font-bold text-amber-950 dark:text-amber-200">
                      Nhánh 3: Cả Hiệu trưởng & Phó Hiệu trưởng Cùng vắng mặt
                    </p>
                    <p className="mt-1 text-amber-900 dark:text-amber-300">
                      Khóa thao tác phê duyệt; hợp đồng bắt buộc giữ nguyên ở trạng thái{' '}
                      <strong>Đang chờ phê duyệt</strong> cho đến khi có lãnh đạo trở lại.
                    </p>
                  </div>
                </div>
              </section>

              {/* Right: Before -> Current -> Final Completion Outcome & Team Squads */}
              <section className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7 space-y-4">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="text-base font-bold text-ink">
                    Đối chiếu Tiến trình & Kết quả Sau Khi Hoàn Thành
                  </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
                  <div className="rounded-xl border border-line bg-subtle/50 p-3.5 space-y-1.5">
                    <span className="rounded bg-surface px-2 py-0.5 font-mono text-[10px] font-bold text-ink-muted border border-line">
                      TRƯỚC ĐÂY
                    </span>
                    <p className="font-bold text-ink">Soạn thảo Word rời rạc</p>
                    <p className="text-ink-secondary leading-relaxed">
                      Dễ bị sửa nhầm điều khoản pháp lý chuẩn, khó đối chiếu các lần thương lượng với đối tác và không tự
                      động đồng bộ lên kho HEMIS.
                    </p>
                  </div>

                  <div className="rounded-xl border-2 border-primary bg-primary-subtle/40 p-3.5 space-y-1.5">
                    <span className="rounded bg-primary px-2 py-0.5 font-mono text-[10px] font-bold text-primary-foreground">
                      HIỆN TẠI (CHẶNG 06)
                    </span>
                    <p className="font-bold text-ink">Đã chạy 2 Trang + Cloud Vercel</p>
                    <p className="text-ink-secondary leading-relaxed">
                      Đã có Server Trường phân quyền, khóa vai trò, 03 mẫu chuẩn ẩn danh xem trước A4, OTP đối tác, quy
                      tắc vắng mặt BGH và Kho HR HEMIS tự sinh.
                    </p>
                  </div>

                  <div className="rounded-xl border border-emerald-300 bg-emerald-50/50 p-3.5 space-y-1.5 dark:border-emerald-800 dark:bg-emerald-950/25">
                    <span className="rounded bg-emerald-600 px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      ĐÍCH HOÀN THÀNH
                    </span>
                    <p className="font-bold text-ink">Vận hành Thật & Đa Đơn vị</p>
                    <p className="text-ink-secondary leading-relaxed">
                      Xóa dữ liệu tự sinh để Cô nạp nhân sự thật, lưu CSDL bền vững, xuất PDF ký kết chuẩn và gắn được cho
                      mọi đơn vị khác qua <code>HR_SOURCE_URL</code>.
                    </p>
                  </div>
                </div>

                {/* 4 Team Workstreams Mapped to Codebase */}
                <div className="border-t border-line pt-3.5">
                  <p className="mb-2.5 flex items-center gap-1.5 text-xs font-bold text-ink">
                    <Users className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                    Bản đồ Phân công 4 Mảng Công việc cho Nhóm trên GitHub
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                    <div className="rounded-xl border border-line bg-subtle/35 p-3">
                      <p className="flex items-center gap-1.5 font-bold text-ink">
                        <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Mảng 1: Cổng Trường PHP & Kho HR HEMIS
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-primary">
                        php-lms-portal/ • external-hr-store/
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-subtle/35 p-3">
                      <p className="flex items-center gap-1.5 font-bold text-ink">
                        <Code2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Mảng 2: Core API, RBAC, Ủy quyền & CSDL
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-primary">
                        server/index.ts • server/seedClmData.ts
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-subtle/35 p-3">
                      <p className="flex items-center gap-1.5 font-bold text-ink">
                        <FileLock2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Mảng 3: Soạn thảo 03 Mẫu A4 & Cổng OTP Bên B
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-primary">
                        CreateContract • ContractA4Preview • partner/
                      </p>
                    </div>
                    <div className="rounded-xl border border-line bg-subtle/35 p-3">
                      <p className="flex items-center gap-1.5 font-bold text-ink">
                        <FileCheck2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Mảng 4: Split-View Thẩm định, BGH & Admin
                      </p>
                      <p className="mt-1 font-mono text-[11px] text-primary">
                        Review* • Approval* • Reports • admin/
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
