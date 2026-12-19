import * as React from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Database,
  Lock,
  RefreshCw,
  RotateCcw,
  Trash2,
  Unlock,
  Upload,
  UserCog,
  Users,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { AssignableRole } from '@/types/dynamic';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { Input, SelectInput } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';

const SAMPLE_EXTERNAL_UNIT_JSON = JSON.stringify(
  {
    orgId: '22222222-3333-4444-8555-666666660099',
    orgName: 'Cơ sở Đào tạo Liên kết Mẫu (Dữ liệu ẩn danh)',
    _CO_CAU_TO_CHUC: [
      {
        Id: 'ext-bgh',
        Created: '2026-12-15',
        Modified: '2026-12-15',
        DON_VI_ID: '22222222-3333-4444-8555-666666660099',
        PARENT_ID: null,
        MA_CAP_CHA: null,
        MA_TO_CHUC_ID: 'BGH_EXT',
        TEN_TO_CHUC: 'Ban Giám hiệu Đơn vị Liên kết',
        LOAI_DON_VI_ID: 'LĐV-01',
        SO_QUYET_DINH: '01/QĐ-ĐVLK',
        NGAY_RA_QD: '2025-01-10',
        TRANG_THAI: 'HOAT_DONG',
        MA_DINH_DANH_DIEN_TU: 'EXT-BGH',
      },
      {
        Id: 'ext-khoa-cm',
        Created: '2026-12-15',
        Modified: '2026-12-15',
        DON_VI_ID: '22222222-3333-4444-8555-666666660099',
        PARENT_ID: 'ext-bgh',
        MA_CAP_CHA: 'BGH_EXT',
        MA_TO_CHUC_ID: 'KHOA_CM',
        TEN_TO_CHUC: 'Khoa Chuyên môn Liên kết',
        LOAI_DON_VI_ID: 'KHOA',
        SO_QUYET_DINH: '02/QĐ-ĐVLK',
        NGAY_RA_QD: '2025-01-10',
        TRANG_THAI: 'HOAT_DONG',
        MA_DINH_DANH_DIEN_TU: 'EXT-KHOA',
      },
    ],
    _CANBO_HOSO: [
      {
        Id: 'cb-ext-ht',
        Created: '2026-12-15',
        Modified: '2026-12-15',
        CCCD: '000000009901',
        HO_DEM: 'Lãnh đạo',
        TEN_GOI: 'Đơn vị Liên kết 01 (Hiệu trưởng – Mẫu)',
        NGAY_SINH: '1976-01-01',
        DAN_TOC_ID: '01',
        GIOI_TINH_ID: 'NAM',
        QUOC_TICH_ID: 'VN',
        DON_VI_ID: '22222222-3333-4444-8555-666666660099',
        MA_CAN_BO: 'EXT-BGH-01',
        EMAIL: 'lanhdao.ext@clm-template.edu.vn',
        DIEN_THOAI: '0900009901',
        TRANG_THAI_CAN_BO_ID: 'ttcb-1',
        CHUC_DANH_NGHE_NGHIEP: 'cdgv-cc',
        CHUC_DANH_GIANG_VIEN: 'cdgv-cc',
        CHUC_VU_ID: 'cv-ht',
        MA_PHONG_BAN: 'ext-bgh',
        TRINH_DO_DAO_TAO_ID: 'td-ts',
        CHUC_DANH_KHOA_HOC: 'cdkh-pgs',
        IS_VIEN_CHUC: true,
        TEN_CHUYEN_NGANH: 'Quản lý Đào tạo',
        NGAY_TUYEN_DUNG: '2006-09-01',
      },
      {
        Id: 'cb-ext-gv1',
        Created: '2026-12-15',
        Modified: '2026-12-15',
        CCCD: '000000009902',
        HO_DEM: 'Giảng viên',
        TEN_GOI: 'Đơn vị Liên kết 02 (Người tạo – Mẫu)',
        NGAY_SINH: '1990-01-01',
        DAN_TOC_ID: '01',
        GIOI_TINH_ID: 'NU',
        QUOC_TICH_ID: 'VN',
        DON_VI_ID: '22222222-3333-4444-8555-666666660099',
        MA_CAN_BO: 'EXT-KHOA-12',
        EMAIL: 'giangvien.ext@clm-template.edu.vn',
        DIEN_THOAI: '0900009902',
        TRANG_THAI_CAN_BO_ID: 'ttcb-1',
        CHUC_DANH_NGHE_NGHIEP: 'cdgv-gv',
        CHUC_DANH_GIANG_VIEN: 'cdgv-gv',
        CHUC_VU_ID: 'cv-gv',
        MA_PHONG_BAN: 'ext-khoa-cm',
        TRINH_DO_DAO_TAO_ID: 'td-ths',
        CHUC_DANH_KHOA_HOC: 'cdkh-none',
        IS_VIEN_CHUC: true,
        TEN_CHUYEN_NGANH: 'Chuyên ngành Đào tạo',
        NGAY_TUYEN_DUNG: '2016-09-01',
      },
    ],
  },
  null,
  2,
);

export function AdminUsersPage() {
  const {
    users,
    departments,
    hrStaff,
    roleAssignments,
    leadershipStatus,
    hrSourceConfig,
    hemisDanhMucCount,
    assignStaffRole,
    updateLeadershipStatus,
    updateHrSourceConfig,
    seedHrStore,
    clearHrStore,
    importHrData,
    syncHemisCatalogs,
    toggleUserStatus,
  } = useClm();

  const [search, setSearch] = React.useState('');
  const [hrUrlInput, setHrUrlInput] = React.useState(hrSourceConfig.hrApiBaseUrl);
  const [donViIdInput, setDonViIdInput] = React.useState(hrSourceConfig.donViId);
  const [importOpen, setImportOpen] = React.useState(false);
  const [importJsonText, setImportJsonText] = React.useState(SAMPLE_EXTERNAL_UNIT_JSON);
  const [clearConfirmOpen, setClearConfirmOpen] = React.useState(false);
  const [lockTargetId, setLockTargetId] = React.useState<string | null>(null);

  React.useEffect(() => {
    setHrUrlInput(hrSourceConfig.hrApiBaseUrl);
    setDonViIdInput(hrSourceConfig.donViId);
  }, [hrSourceConfig.hrApiBaseUrl, hrSourceConfig.donViId]);

  const internalUsers = users.filter((u) => u.role !== 'partner');
  const filtered = internalUsers.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.employeeCode.toLowerCase().includes(q) ||
      u.unitName.toLowerCase().includes(q)
    );
  });

  const lockTarget = users.find((u) => u.id === lockTargetId);

  const handleSaveHrConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateHrSourceConfig({
      hrApiBaseUrl: hrUrlInput,
      donViId: donViIdInput,
    });
  };

  const handleImportSubmit = async () => {
    try {
      const parsed = JSON.parse(importJsonText);
      await importHrData(parsed);
      setImportOpen(false);
    } catch {
      alert('Dữ liệu JSON không hợp lệ. Vui lòng kiểm tra cú pháp JSON.');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportJsonText(reader.result);
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
          Kho Nhân sự Độc lập (HEMIS) & Phân bổ Vai trò
        </h1>
        <HelpPopover title="Mô hình Kho HR Độc lập & Khóa vai trò" align="start">
          <p>
            • <strong>Kho HR tách rời:</strong> Dịch vụ lưu trữ Giảng viên, Thạc sĩ, Tiến sĩ, Trưởng phòng, BGH chạy độc
            lập theo chuẩn API HEMIS V2.0. Khi kiểm thử xong, Cô bấm <strong>Xóa dữ liệu tự sinh</strong> và nạp JSON
            nhân sự thật (hoặc trỏ URL sang kho của đơn vị khác) mà không cần sửa code CLM.
          </p>
          <p>
            • <strong>Phân bổ & Khóa vai trò:</strong> Admin gán ai làm Người tạo, Thẩm định hay Người duyệt; khi họ vào
            từ LMS PHP, giao diện tự khóa đúng vai trò đó.
          </p>
        </HelpPopover>
      </div>

      {/* 1. External HR Repository Config & Seed/Clear/Import */}
      <Card className="border-primary/30">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              Kết nối Kho Nhân sự & Đơn vị (HEMIS V2.0)
            </CardTitle>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={
                  hrSourceConfig.connected
                    ? 'rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'rounded-full bg-red-100 px-2.5 py-1 font-semibold text-red-800 dark:bg-red-950 dark:text-red-300'
                }
              >
                {hrSourceConfig.connected ? 'Đã kết nối Kho HR' : 'Mất kết nối Kho HR'}
              </span>
              <span className="rounded-full border border-line bg-subtle px-2.5 py-1 font-semibold text-ink-secondary">
                {hrSourceConfig.isAutoGeneratedSeed ? 'Dữ liệu tự sinh' : 'Dữ liệu tùy chỉnh'}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={handleSaveHrConfig} className="grid grid-cols-1 gap-3 md:grid-cols-12">
            <div className="md:col-span-5">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Địa chỉ API Kho Nhân sự độc lập (HR_SOURCE_URL):
              </label>
              <Input
                value={hrUrlInput}
                onChange={(e) => setHrUrlInput(e.target.value)}
                placeholder="http://127.0.0.1:4001"
              />
            </div>
            <div className="md:col-span-4">
              <label className="mb-1 block text-xs font-semibold text-ink">
                Mã định danh Đơn vị Bộ GD&ĐT (DON_VI_ID):
              </label>
              <Input
                value={donViIdInput}
                onChange={(e) => setDonViIdInput(e.target.value)}
                placeholder="11111111-2222-4333-8444-555555550001"
              />
            </div>
            <div className="md:col-span-3 flex items-end">
              <Button type="submit" className="w-full">
                <RefreshCw className="h-3.5 w-3.5" />
                Lưu & Kết nối Kho HR
              </Button>
            </div>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-subtle/40 p-3 text-xs">
            <p className="font-medium text-ink">
              Nhân sự trong kho: <strong>{hrStaff.length || internalUsers.length}</strong> cán bộ • Danh mục HEMIS:{' '}
              <strong>{hemisDanhMucCount}</strong> bảng
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => void syncHemisCatalogs()}>
                <RefreshCw className="h-3.5 w-3.5" />
                Đồng bộ Danh mục HEMIS
              </Button>
              <Button size="sm" variant="outline" onClick={() => setImportOpen(!importOpen)}>
                <Upload className="h-3.5 w-3.5" />
                Nạp dữ liệu JSON mới
              </Button>
              <Button size="sm" variant="secondary" onClick={() => void seedHrStore()}>
                <RotateCcw className="h-3.5 w-3.5" />
                Khôi phục dữ liệu tự sinh
              </Button>
              <Button size="sm" variant="danger" onClick={() => setClearConfirmOpen(true)}>
                <Trash2 className="h-3.5 w-3.5" />
                Xóa dữ liệu tự sinh
              </Button>
            </div>
          </div>

          {importOpen && (
            <div className="rounded-xl border border-primary/40 bg-surface p-4 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-ink">
                  Nạp dữ liệu Đơn vị & Cán bộ chuẩn HEMIS (_CO_CAU_TO_CHUC, _CANBO_HOSO)
                </p>
                <input
                  type="file"
                  accept=".json,application/json"
                  onChange={handleFileUpload}
                  className="text-xs text-ink-secondary"
                />
              </div>
              <textarea
                rows={10}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                className="w-full rounded-lg border border-line bg-canvas p-3 font-mono text-[11px] text-ink focus:border-primary focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <Button size="sm" variant="ghost" onClick={() => setImportOpen(false)}>
                  Đóng
                </Button>
                <Button size="sm" onClick={() => void handleImportSubmit()}>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Xác nhận Nạp vào Kho HR Độc lập
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 2. Leadership Absence Rule Configuration */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <UserCog className="h-4 w-4 text-primary" />
            Trạng thái công tác & Ủy quyền Ban Giám hiệu
            <HelpPopover title="Quy tắc xử lý khi Lãnh đạo vắng mặt">
              <p>
                • <strong>Hiệu trưởng có mặt:</strong> Phê duyệt theo phân cấp chuẩn.
              </p>
              <p>
                • <strong>Hiệu trưởng vắng mặt:</strong> Hệ thống tự động ủy quyền cho Phó Hiệu trưởng ký duyệt thay và
                lưu vết vào Audit Log.
              </p>
              <p>
                • <strong>Cả hai cùng vắng mặt:</strong> Khóa nút duyệt, hợp đồng giữ nguyên ở trạng thái{' '}
                <em>Đang chờ phê duyệt</em> cho tới khi có lãnh đạo trở lại.
              </p>
            </HelpPopover>
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4 rounded-xl border border-line p-4 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-bold text-ink">{leadershipStatus.principalName}</p>
              <p className="text-ink-secondary">Người phê duyệt cấp cao nhất</p>
            </div>
            <Button
              size="sm"
              variant={leadershipStatus.principalAvailable ? 'success' : 'danger'}
              onClick={() =>
                void updateLeadershipStatus({
                  principalAvailable: !leadershipStatus.principalAvailable,
                })
              }
            >
              {leadershipStatus.principalAvailable ? 'Đang có mặt' : 'Đang vắng mặt'}
            </Button>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-line p-4 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-bold text-ink">{leadershipStatus.vicePrincipalName}</p>
              <p className="text-ink-secondary">Phê duyệt theo phân cấp / Ký thay HT</p>
            </div>
            <Button
              size="sm"
              variant={leadershipStatus.vicePrincipalAvailable ? 'success' : 'danger'}
              onClick={() =>
                void updateLeadershipStatus({
                  vicePrincipalAvailable: !leadershipStatus.vicePrincipalAvailable,
                })
              }
            >
              {leadershipStatus.vicePrincipalAvailable ? 'Đang có mặt' : 'Đang vắng mặt'}
            </Button>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-amber-300 bg-amber-50/70 p-4 text-xs dark:border-amber-800 dark:bg-amber-950/30">
            <p className="font-bold text-amber-950 dark:text-amber-200">Hiệu lực áp dụng tức thời:</p>
            <p className="mt-1 leading-relaxed text-amber-900 dark:text-amber-300">
              {!leadershipStatus.principalAvailable && !leadershipStatus.vicePrincipalAvailable ? (
                <span className="inline-flex items-start gap-1.5 font-semibold text-red-700 dark:text-red-300">
                  <AlertTriangle className="h-4 w-4 shrink-0" />
                  Cả Hiệu trưởng & Phó Hiệu trưởng đều vắng mặt: Mọi hồ sơ chờ duyệt sẽ giữ nguyên trạng thái Đang chờ
                  phê duyệt (khóa nút duyệt).
                </span>
              ) : !leadershipStatus.principalAvailable ? (
                <span>
                  Hiệu trưởng vắng mặt → <strong>Phó Hiệu trưởng</strong> được mở quyền ký phê duyệt thay và ghi nhận tự
                  động vào Audit Log.
                </span>
              ) : (
                <span>Hiệu trưởng đang có mặt → Luồng phê duyệt vận hành theo ma trận chuẩn.</span>
              )}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* 3. Staff Role Assignment Table */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-4 w-4 text-primary" />
              Phân bổ Vai trò nhân sự ({filtered.length})
            </CardTitle>
            <div className="w-full sm:w-72">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên, mã CB, học vị, đơn vị..."
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-y border-line bg-subtle/60 text-ink-secondary">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cán bộ / Học hàm - Học vị</th>
                  <th className="px-4 py-3 font-semibold">Mã CB & Đơn vị</th>
                  <th className="px-4 py-3 font-semibold">Vai trò Admin phân công</th>
                  <th className="px-4 py-3 font-semibold">Chế độ Khóa vai trò</th>
                  <th className="px-4 py-3 text-right font-semibold">Trạng thái TK</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((u) => {
                  const assign = roleAssignments[u.id];
                  const isRootAdmin = u.id === 'cb-admin-co';
                  const isRoleLocked = assign?.roleLocked ?? true;
                  return (
                    <tr key={u.id} className="hover:bg-subtle/40">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{u.fullName}</p>
                        <p className="text-[11px] text-ink-secondary">
                          {u.title} • {u.email}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-mono font-semibold text-primary">{u.employeeCode}</p>
                        <p className="text-[11px] text-ink-secondary">{u.unitName}</p>
                      </td>
                      <td className="px-4 py-3">
                        {isRootAdmin ? (
                          <span className="inline-flex items-center gap-1.5 rounded-lg bg-primary-subtle px-2.5 py-1 font-semibold text-primary">
                            <Lock className="h-3.5 w-3.5" />
                            Admin Trường (Cô – Cố định)
                          </span>
                        ) : (
                          <SelectInput
                            aria-label={`Phân vai trò cho ${u.fullName}`}
                            value={assign?.assignedRole ?? u.role}
                            onChange={(e) =>
                              void assignStaffRole(u.id, e.target.value as AssignableRole, isRoleLocked)
                            }
                            className="h-8 max-w-[215px] text-xs"
                          >
                            <option value="unassigned">Chưa cấp quyền (Khóa)</option>
                            <option value="creator">{ROLE_META.creator.shortLabel} (Soạn thảo HĐ)</option>
                            <option value="reviewer">{ROLE_META.reviewer.shortLabel} (Pháp chế / KH-TC)</option>
                            <option value="approver">{ROLE_META.approver.shortLabel} (Phê duyệt HĐ)</option>
                            <option value="admin">{ROLE_META.admin.shortLabel}</option>
                          </SelectInput>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          disabled={isRootAdmin}
                          onClick={() =>
                            void assignStaffRole(u.id, assign?.assignedRole ?? u.role, !isRoleLocked)
                          }
                          className={
                            isRoleLocked
                              ? 'inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-300 cursor-pointer disabled:opacity-70'
                              : 'inline-flex items-center gap-1 rounded-full bg-subtle px-2.5 py-1 text-[11px] font-medium text-ink-secondary cursor-pointer'
                          }
                        >
                          {isRoleLocked ? (
                            <>
                              <Lock className="h-3 w-3" />
                              Đã khóa chỉ 1 vai trò
                            </>
                          ) : (
                            <>
                              <Unlock className="h-3 w-3" />
                              Mở chuyển vai demo
                            </>
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRootAdmin}
                          onClick={() => setLockTargetId(u.id)}
                        >
                          {u.status === 'active' ? 'Đang hoạt động' : 'Tài khoản bị khóa'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* 4. Departments Grid */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-primary" />
            Cơ cấu Tổ chức đồng bộ ({departments.length} đơn vị)
          </CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {departments.map((d) => (
            <div key={d.id} className="rounded-lg border border-line bg-subtle/30 p-3.5 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="rounded bg-primary-subtle px-1.5 py-0.5 font-mono text-[11px] font-bold text-primary">
                  {d.code}
                </span>
                <span className="text-[11px] text-ink-muted tabular-nums">{d.memberCount} nhân sự</span>
              </div>
              <p className="pt-1 font-semibold text-ink">{d.name}</p>
              <p className="text-[11px] text-ink-secondary">Phụ trách: {d.headName}</p>
            </div>
          ))}
        </CardContent>
      </Card>

      <ConfirmModal
        open={clearConfirmOpen}
        onOpenChange={setClearConfirmOpen}
        title="Xóa toàn bộ dữ liệu nhân sự tự sinh trong Kho HR?"
        description="Toàn bộ 10 nhân sự và 08 đơn vị tự sinh trong Kho HR độc lập sẽ được xóa trắng để Cô nạp dữ liệu thật của Trường hoặc đơn vị khác. Tài khoản Admin của Cô vẫn được giữ lại để quản trị."
        confirmLabel="Xác nhận xóa dữ liệu tự sinh"
        confirmVariant="danger"
        onConfirm={() => {
          void clearHrStore();
        }}
      />

      <ConfirmModal
        open={Boolean(lockTarget)}
        onOpenChange={(o) => !o && setLockTargetId(null)}
        title={
          lockTarget?.status === 'active'
            ? `Khóa truy cập tài khoản ${lockTarget.fullName}?`
            : `Mở khóa tài khoản ${lockTarget?.fullName}?`
        }
        description="Thay đổi trạng thái hoạt động của tài khoản trên hệ thống CLM-UED."
        confirmLabel={lockTarget?.status === 'active' ? 'Khóa tài khoản' : 'Mở khóa'}
        confirmVariant={lockTarget?.status === 'active' ? 'danger' : 'success'}
        onConfirm={() => {
          if (lockTarget) toggleUserStatus(lockTarget.id);
        }}
      />
    </div>
  );
}
