import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import {
  Building2,
  CheckCircle2,
  ExternalLink,
  Layers,
  Moon,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Sun,
  Trash2,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { UserRole } from '@/types/clm';
import type { AssignableRole } from '@/types/dynamic';
import { Button } from '@/components/ui/Button';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { FormField, Input, SelectInput } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { cn } from '@/utils/cn';

const POSITION_OPTIONS = [
  { id: 'cv-gv', label: 'Giảng viên' },
  { id: 'cv-cv', label: 'Chuyên viên' },
  { id: 'cv-tp', label: 'Trưởng phòng' },
  { id: 'cv-tk', label: 'Trưởng khoa' },
  { id: 'cv-pht', label: 'Phó Hiệu trưởng' },
  { id: 'cv-ht', label: 'Hiệu trưởng' },
];

const DEGREE_OPTIONS = [
  { id: 'td-ths', label: 'Thạc sĩ' },
  { id: 'td-ts', label: 'Tiến sĩ' },
  { id: 'td-cn', label: 'Cử nhân' },
];

type StaffGroupFilter = 'all' | 'bgh' | 'heads' | 'staff' | 'unassigned';

export function SchoolPortalPage() {
  const {
    users,
    departments,
    contracts,
    roleAssignments,
    leadershipStatus,
    assignStaffRole,
    addCustomStaff,
    updateLeadershipStatus,
    seedHrStore,
    clearHrStore,
    loginAsStaff,
    theme,
    toggleTheme,
    toasts,
    dismissToast,
  } = useClm();
  const navigate = useNavigate();

  const [groupFilter, setGroupFilter] = useState<StaffGroupFilter>('all');
  const [search, setSearch] = useState('');
  const [highlightId, setHighlightId] = useState<string | null>(null);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);

  // Add staff modal state
  const [addOpen, setAddOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [positionId, setPositionId] = useState('cv-gv');
  const [degreeId, setDegreeId] = useState('td-ths');
  const [unitId, setUnitId] = useState(departments[0]?.id ?? 'dep-it');
  const [initialRole, setInitialRole] = useState<AssignableRole>('creator');

  const internalStaff = users.filter((u) => u.role !== 'partner');

  const getAssignedRole = (userId: string, fallbackRole: UserRole): AssignableRole => {
    if (userId === 'cb-admin-co') return 'admin';
    return roleAssignments[userId]?.assignedRole ?? fallbackRole;
  };

  const classifyGroup = (title: string): 'bgh' | 'heads' | 'staff' => {
    const t = title.toLowerCase();
    if (t.includes('hiệu trưởng')) return 'bgh';
    if (t.includes('trưởng phòng') || t.includes('trưởng khoa') || t.includes('admin')) return 'heads';
    return 'staff';
  };

  const filteredStaff = internalStaff.filter((u) => {
    const effRole = getAssignedRole(u.id, u.role);
    const grp = classifyGroup(u.title);
    if (groupFilter === 'unassigned' && effRole !== 'unassigned') return false;
    if (groupFilter === 'bgh' && grp !== 'bgh') return false;
    if (groupFilter === 'heads' && grp !== 'heads') return false;
    if (groupFilter === 'staff' && grp !== 'staff') return false;

    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.title.toLowerCase().includes(q) ||
      u.unitName.toLowerCase().includes(q) ||
      u.employeeCode.toLowerCase().includes(q)
    );
  });

  const assignedCount = internalStaff.filter(
    (u) => getAssignedRole(u.id, u.role) !== 'unassigned',
  ).length;
  const pendingApprovalCount = contracts.filter((c) => c.status === 'pending_approval').length;

  const handleRoleSelect = async (staffId: string, nextRole: AssignableRole) => {
    await assignStaffRole(staffId, nextRole, true, 'Phân quyền từ Server Trường');
    setHighlightId(staffId);
  };

  const handleOpenStaffWorkspace = (staffId: string) => {
    window.open(`/?sso_staff=${encodeURIComponent(staffId)}`, '_blank', 'noopener');
  };

  const handleEnterAdminClm = async () => {
    const role = await loginAsStaff('cb-admin-co', true);
    if (role) {
      navigate(ROLE_META[role].defaultRoute);
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) return;
    const pos = POSITION_OPTIONS.find((p) => p.id === positionId) ?? POSITION_OPTIONS[0];
    const deg = DEGREE_OPTIONS.find((d) => d.id === degreeId) ?? DEGREE_OPTIONS[0];
    const dept = departments.find((d) => d.id === unitId) ?? departments[0];
    const newId = await addCustomStaff({
      fullName: fullName.trim(),
      positionId: pos.id,
      positionLabel: pos.label,
      degreeId: deg.id,
      degreeLabel: deg.label,
      unitId: dept?.id ?? 'dep-it',
      unitName: dept?.name ?? 'Khoa Tin học',
      assignedRole: initialRole,
    });
    if (newId) {
      setFullName('');
      setAddOpen(false);
      setHighlightId(newId);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 shadow-2xs backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary text-xs font-extrabold text-primary-foreground">
              UED
            </div>
            <span className="truncate text-sm font-bold text-ink">
              Server Trường — Admin Phân quyền Hợp đồng
            </span>
            <span className="hidden rounded-md border border-fuchsia-300 bg-fuchsia-50 px-2 py-0.5 text-[11px] font-bold text-fuchsia-800 md:inline-block dark:border-fuchsia-800 dark:bg-fuchsia-950/60 dark:text-fuchsia-200">
              CỔNG TRƯỜNG (ADMIN)
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1.5 rounded-full border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 lg:inline-flex dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Phiên: Admin Trường (Cô)</span>
            </span>

            <Link
              to="/architecture"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Sơ đồ 3D/2D</span>
            </Link>

            <Button variant="outline" size="sm" onClick={() => void handleEnterAdminClm()}>
              <span>Quản trị CLM</span>
            </Button>

            <Link
              to="/login"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground hover:opacity-90"
            >
              <span>Web Hợp đồng CLM-UED</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển đổi giao diện Sáng/Tối"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {/* Control Strip: Stats + BGH Presence Toggles */}
        <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-4 shadow-2xs lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
                Danh mục Vị trí, Cán bộ Trường & Phân quyền Hợp đồng
              </h1>
              <HelpPopover title="Cách Admin Trường phân quyền cho cán bộ" align="start">
                <p>
                  1. Chọn quyền tại cột <strong>Phân quyền trên Web Hợp đồng</strong> cho từng Hiệu trưởng, Phó Hiệu
                  trưởng, Trưởng phòng, Trưởng khoa, Giảng viên hoặc Chuyên viên.
                </p>
                <p>
                  2. Quyền được lưu và khóa ngay lập tức. Khi cán bộ đó đăng nhập vào <strong>Web Hợp đồng</strong>,
                  hệ thống mở thẳng đúng giao diện vai trò họ đảm nhiệm.
                </p>
                <p>
                  3. Bật/tắt <strong>Có mặt / Vắng mặt</strong> của Hiệu trưởng và Phó Hiệu trưởng để kiểm thử ủy quyền
                  ký thay hoặc giữ trạng thái <em>Đang chờ phê duyệt</em>.
                </p>
              </HelpPopover>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
              <span>
                Nhân sự: <strong className="text-ink tabular-nums">{internalStaff.length}</strong>
              </span>
              <span>•</span>
              <span>
                Đã cấp quyền: <strong className="text-emerald-700 dark:text-emerald-400 tabular-nums">{assignedCount}</strong>
              </span>
              <span>•</span>
              <span>
                Tổng hồ sơ HĐ: <strong className="text-ink tabular-nums">{contracts.length}</strong>
              </span>
              <span>•</span>
              <span>
                Chờ BGH duyệt: <strong className="text-amber-700 dark:text-amber-400 tabular-nums">{pendingApprovalCount}</strong>
              </span>
            </div>
          </div>

          {/* BGH Availability & Data Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                void updateLeadershipStatus({ principalAvailable: !leadershipStatus.principalAvailable })
              }
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                leadershipStatus.principalAvailable
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
              )}
            >
              {leadershipStatus.principalAvailable ? (
                <UserCheck className="h-3.5 w-3.5" />
              ) : (
                <UserX className="h-3.5 w-3.5" />
              )}
              <span>Hiệu trưởng: {leadershipStatus.principalAvailable ? 'Có mặt' : 'Vắng mặt'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                void updateLeadershipStatus({ vicePrincipalAvailable: !leadershipStatus.vicePrincipalAvailable })
              }
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                leadershipStatus.vicePrincipalAvailable
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300'
                  : 'border-red-300 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300',
              )}
            >
              {leadershipStatus.vicePrincipalAvailable ? (
                <UserCheck className="h-3.5 w-3.5" />
              ) : (
                <UserX className="h-3.5 w-3.5" />
              )}
              <span>Phó HT: {leadershipStatus.vicePrincipalAvailable ? 'Có mặt' : 'Vắng mặt'}</span>
            </button>

            <Button size="sm" onClick={() => setAddOpen(true)}>
              <Plus className="h-3.5 w-3.5" />
              <span>Thêm cán bộ</span>
            </Button>
          </div>
        </div>

        {/* Staff Role Assignment Directory */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs">
          <div className="flex flex-col gap-3 border-b border-line bg-subtle/50 p-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Tất cả vị trí'],
                  ['bgh', 'Hiệu trưởng / Phó HT'],
                  ['heads', 'Trưởng phòng / Trưởng khoa'],
                  ['staff', 'Giảng viên / Chuyên viên'],
                  ['unassigned', 'Chưa cấp quyền'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setGroupFilter(key)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    groupFilter === key
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-56">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm tên, chức vụ, đơn vị..."
                  className="h-8 w-full rounded-lg border border-line bg-surface pr-3 pl-8 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
                />
              </div>

              <Button variant="outline" size="sm" onClick={() => void seedHrStore()}>
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Khôi phục mẫu</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => setClearConfirmOpen(true)}>
                <Trash2 className="h-3.5 w-3.5 text-red-600" />
                <span>Xóa tự sinh</span>
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-subtle/30 text-xs text-ink-secondary">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cán bộ / Mã viên chức</th>
                  <th className="px-4 py-3 font-semibold">Chức vụ & Đơn vị</th>
                  <th className="px-4 py-3 font-semibold">Phân quyền trên Web Hợp đồng</th>
                  <th className="px-4 py-3 text-right font-semibold">Mở nhanh trang đảm nhiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-ink-muted">
                      Không có cán bộ nào phù hợp bộ lọc. Bấm <strong>Khôi phục mẫu</strong> hoặc{' '}
                      <strong>Thêm cán bộ</strong> để bổ sung.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((u) => {
                    const isRootAdmin = u.id === 'cb-admin-co';
                    const effRole = getAssignedRole(u.id, u.role);
                    const isHighlighted = highlightId === u.id;

                    return (
                      <tr
                        key={u.id}
                        className={cn(
                          'transition-colors hover:bg-subtle/40',
                          isHighlighted && 'bg-emerald-50/50 dark:bg-emerald-950/20',
                        )}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <p className="text-xs font-bold text-ink sm:text-sm">{u.fullName}</p>
                            {isHighlighted && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />}
                          </div>
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            {u.employeeCode} • {u.email}
                          </p>
                        </td>

                        <td className="px-4 py-3 text-xs">
                          <p className="font-semibold text-ink">{u.title}</p>
                          <p className="mt-0.5 flex items-center gap-1 text-ink-secondary">
                            <Building2 className="h-3 w-3 shrink-0" />
                            <span>{u.unitName}</span>
                          </p>
                        </td>

                        <td className="px-4 py-3">
                          {isRootAdmin ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                              <ShieldCheck className="h-3.5 w-3.5" />
                              <span>Quản trị hệ thống (Admin gốc)</span>
                            </span>
                          ) : (
                            <select
                              aria-label={`Chọn quyền cho ${u.fullName}`}
                              value={effRole}
                              onChange={(e) => void handleRoleSelect(u.id, e.target.value as AssignableRole)}
                              className={cn(
                                'h-8.5 rounded-lg border px-2.5 text-xs font-semibold focus:border-primary focus:outline-none cursor-pointer',
                                effRole === 'unassigned'
                                  ? 'border-line bg-subtle text-ink-muted'
                                  : effRole === 'approver'
                                    ? 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200'
                                    : effRole === 'reviewer'
                                      ? 'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/50 dark:text-purple-200'
                                      : effRole === 'admin'
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                                        : 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200',
                              )}
                            >
                              <option value="unassigned">— Chưa cấp quyền —</option>
                              <option value="creator">Người tạo (Khởi tạo hợp đồng)</option>
                              <option value="reviewer">Thẩm định (Pháp chế / KH-TC)</option>
                              <option value="approver">Người duyệt (Ban Giám hiệu)</option>
                              <option value="admin">Quản trị hệ thống (Admin)</option>
                            </select>
                          )}
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {effRole === 'unassigned' ? (
                            <span className="text-xs text-ink-muted">Chưa cấp quyền</span>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleOpenStaffWorkspace(u.id)}
                            >
                              <span>Đăng nhập CLM ({ROLE_META[effRole].shortLabel})</span>
                              <ExternalLink className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {/* Add Staff Modal */}
      <Dialog.Root open={addOpen} onOpenChange={setAddOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-base font-semibold text-ink">
                Thêm vị trí / cán bộ mới & Phân quyền
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="rounded p-1 text-ink-muted hover:bg-subtle cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>

            <form onSubmit={(e) => void handleAddSubmit(e)} className="mt-4 space-y-3.5">
              <FormField label="Họ tên hoặc nhãn vị trí (khuyến nghị ẩn danh tên thật)" htmlFor="sp-name" required>
                <Input
                  id="sp-name"
                  required
                  placeholder="VD: Giảng viên Chuyên môn 03 (Mẫu)"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </FormField>

              <div className="grid grid-cols-2 gap-3">
                <FormField label="Chức vụ" htmlFor="sp-pos">
                  <SelectInput id="sp-pos" value={positionId} onChange={(e) => setPositionId(e.target.value)}>
                    {POSITION_OPTIONS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.label}
                      </option>
                    ))}
                  </SelectInput>
                </FormField>

                <FormField label="Học vị" htmlFor="sp-deg">
                  <SelectInput id="sp-deg" value={degreeId} onChange={(e) => setDegreeId(e.target.value)}>
                    {DEGREE_OPTIONS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.label}
                      </option>
                    ))}
                  </SelectInput>
                </FormField>
              </div>

              <FormField label="Đơn vị công tác" htmlFor="sp-unit">
                <SelectInput id="sp-unit" value={unitId} onChange={(e) => setUnitId(e.target.value)}>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Phân quyền trên Web Hợp đồng" htmlFor="sp-role">
                <SelectInput
                  id="sp-role"
                  value={initialRole}
                  onChange={(e) => setInitialRole(e.target.value as AssignableRole)}
                >
                  <option value="creator">Người tạo (Khởi tạo hợp đồng)</option>
                  <option value="reviewer">Thẩm định (Pháp chế / KH-TC)</option>
                  <option value="approver">Người duyệt (Ban Giám hiệu)</option>
                  <option value="admin">Quản trị hệ thống (Admin)</option>
                  <option value="unassigned">Chưa cấp quyền</option>
                </SelectInput>
              </FormField>

              <div className="flex justify-end gap-2 pt-2">
                <Dialog.Close asChild>
                  <Button variant="outline">Hủy</Button>
                </Dialog.Close>
                <Button type="submit">Lưu cán bộ & Phân quyền</Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Clear Auto-generated Seed Confirmation */}
      <ConfirmModal
        open={clearConfirmOpen}
        onOpenChange={setClearConfirmOpen}
        title="Xóa danh sách nhân sự mẫu tự sinh?"
        description="Hệ thống sẽ xóa danh sách cán bộ mẫu (giữ lại tài khoản Admin Trường của Cô) để sẵn sàng thêm nhân sự mới hoặc nạp JSON đơn vị thật."
        confirmLabel="Xóa dữ liệu tự sinh"
        confirmVariant="danger"
        onConfirm={() => {
          void clearHrStore();
        }}
      />

      {/* Toast Feedback */}
      {toasts.length > 0 && (
        <div
          aria-live="polite"
          className="fixed right-4 bottom-4 z-50 flex w-[360px] max-w-[92vw] flex-col gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className={cn(
                'flex items-start justify-between gap-3 rounded-xl border bg-surface p-3.5 shadow-lg',
                t.variant === 'success' && 'border-emerald-300 dark:border-emerald-800',
                t.variant === 'warning' && 'border-amber-300 dark:border-amber-800',
                t.variant === 'error' && 'border-red-300 dark:border-red-800',
                t.variant === 'info' && 'border-primary/30',
              )}
            >
              <div className="space-y-0.5 text-xs">
                <p className="font-semibold text-ink">{t.title}</p>
                {t.description && <p className="leading-relaxed text-ink-secondary">{t.description}</p>}
              </div>
              <button
                type="button"
                aria-label="Đóng thông báo"
                onClick={() => dismissToast(t.id)}
                className="rounded p-0.5 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
