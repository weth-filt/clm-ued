import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Layers,
  Lock,
  Moon,
  RefreshCw,
  Search,
  Sun,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { UserRole } from '@/types/clm';
import type { AssignableRole } from '@/types/dynamic';
import { Button } from '@/components/ui/Button';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { cn } from '@/utils/cn';
import { getSchoolPortalUrl, isLocalDevHost } from '@/utils/portalEnv';

const ROLE_BADGE_STYLES: Record<AssignableRole, string> = {
  creator:
    'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200',
  reviewer:
    'border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-800 dark:bg-purple-950/60 dark:text-purple-200',
  approver:
    'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
  admin:
    'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
  partner:
    'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200',
  unassigned:
    'border-line bg-subtle text-ink-muted',
};

export function LoginPage() {
  const {
    users,
    roleAssignments,
    loginAsStaff,
    loginAsRole,
    refreshFromBackend,
    theme,
    toggleTheme,
    backendOnline,
    leadershipStatus,
  } = useClm();
  const navigate = useNavigate();

  const [roleFilter, setRoleFilter] = useState<'assigned' | AssignableRole>('assigned');
  const [query, setQuery] = useState('');
  const [syncing, setSyncing] = useState(false);

  const internalStaff = users.filter((u) => u.role !== 'partner');

  const getEffectiveAssignedRole = (userId: string, fallbackRole: UserRole): AssignableRole => {
    if (userId === 'cb-admin-co') return 'admin';
    return roleAssignments[userId]?.assignedRole ?? fallbackRole;
  };

  const filteredStaff = internalStaff.filter((u) => {
    const effRole = getEffectiveAssignedRole(u.id, u.role);
    if (roleFilter === 'assigned' && effRole === 'unassigned') return false;
    if (roleFilter !== 'assigned' && effRole !== roleFilter) return false;

    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      u.fullName.toLowerCase().includes(q) ||
      u.title.toLowerCase().includes(q) ||
      u.unitName.toLowerCase().includes(q) ||
      u.employeeCode.toLowerCase().includes(q)
    );
  });

  const handleStaffLogin = async (staffId: string) => {
    const grantedRole = await loginAsStaff(staffId, true);
    if (grantedRole) {
      navigate(ROLE_META[grantedRole].defaultRoute);
    }
  };

  const handlePartnerPortal = () => {
    loginAsRole('partner', { lockRole: true });
    navigate(ROLE_META.partner.defaultRoute);
  };

  const handleManualRefresh = async () => {
    setSyncing(true);
    await refreshFromBackend();
    setSyncing(false);
  };

  const unassignedCount = internalStaff.filter(
    (u) => getEffectiveAssignedRole(u.id, u.role) === 'unassigned',
  ).length;
  const assignedCount = internalStaff.length - unassignedCount;
  const schoolPortalUrl = getSchoolPortalUrl();
  const isLocal = isLocalDevHost();

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Sticky Top Header */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <GraduationCap className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-ink">CLM – UED • Web Quản lý Hợp đồng</span>
            <span className="hidden rounded-md border border-primary/30 bg-primary-subtle px-2 py-0.5 text-[11px] font-bold text-primary sm:inline-block">
              {isLocal ? 'LOCAL 2 • :5173' : 'CLOUD DEMO'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              title="Đồng bộ lại phân quyền mới nhất từ Server Trường"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              <RefreshCw className={cn('h-3.5 w-3.5', syncing && 'animate-spin text-primary')} />
              <span className="hidden md:inline">Đồng bộ quyền</span>
            </button>
            <Link
              to="/architecture"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-semibold text-ink hover:bg-subtle"
            >
              <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Sơ đồ 3D/2D & Tiến trình</span>
            </Link>
            <a
              href={schoolPortalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-primary/40 bg-primary-subtle px-3 text-xs font-semibold text-primary hover:opacity-90"
            >
              <span>{isLocal ? 'Server Trường – Admin Phân quyền (:8080)' : 'Server Trường – Admin Phân quyền'}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển đổi chế độ Sáng/Tối"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {/* Header & BGH Status Strip */}
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">
              Đăng nhập theo Phân quyền từ Server Trường
            </h1>
            <HelpPopover title="Luồng phân quyền giữa Server Trường & Web Hợp đồng" align="start">
              <p>
                1. Tại <strong>Server Trường ({isLocal ? 'localhost:8080' : '/school-portal'})</strong>, Admin (Cô) xem
                danh mục Hiệu trưởng, Phó Hiệu trưởng, Trưởng phòng, Giảng viên... và chọn quyền cho từng người.
              </p>
              <p>
                2. Tại <strong>Web Hợp đồng này</strong>, người nào đã được phân quyền bấm <strong>Đăng nhập</strong> sẽ
                mở thẳng ra đúng trang đảm nhiệm vai trò đó (và khóa các chức năng khác).
              </p>
            </HelpPopover>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span
              className={cn(
                'rounded-full px-2.5 py-1 font-semibold',
                backendOnline
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                  : 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
              )}
            >
              {backendOnline ? 'Đã kết nối Server Trường' : 'Đồng bộ trực tuyến (Cloud)'}
            </span>
            <span className="rounded-full border border-line bg-subtle px-2.5 py-1 text-ink-secondary">
              HT: <strong className="text-ink">{leadershipStatus.principalAvailable ? 'Có mặt' : 'Vắng'}</strong> • Phó
              HT: <strong className="text-ink">{leadershipStatus.vicePrincipalAvailable ? 'Có mặt' : 'Vắng'}</strong>
            </span>
          </div>
        </div>

        {/* Staff Directory Login Table */}
        <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs">
          {/* Filter & Search Bar */}
          <div className="flex flex-col gap-3 border-b border-line bg-subtle/50 p-3.5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['assigned', `Đã được cấp quyền (${assignedCount})`],
                  ['creator', 'Người tạo'],
                  ['reviewer', 'Thẩm định'],
                  ['approver', 'Người duyệt (BGH)'],
                  ['admin', 'Admin'],
                  ['unassigned', `Chưa cấp quyền (${unassignedCount})`],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRoleFilter(key)}
                  className={cn(
                    'rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    roleFilter === key
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-64">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên, chức vụ, đơn vị..."
                className="h-8 w-full rounded-lg border border-line bg-surface pr-3 pl-8 text-xs text-ink placeholder:text-ink-muted focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          {/* Staff Rows */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-subtle/30 text-xs text-ink-secondary">
                <tr>
                  <th className="px-4 py-3 font-semibold">Cán bộ / Định danh</th>
                  <th className="px-4 py-3 font-semibold">Vị trí & Đơn vị công tác</th>
                  <th className="px-4 py-3 font-semibold">Vai trò được Admin cấp</th>
                  <th className="px-4 py-3 text-right font-semibold">Truy cập trang đảm nhiệm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-xs text-ink-muted">
                      Không có cán bộ nào trong nhóm này. Bạn có thể mở{' '}
                      <a
                        href={schoolPortalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-primary underline"
                      >
                        Server Trường
                      </a>{' '}
                      để phân quyền.
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map((u) => {
                    const effRole = getEffectiveAssignedRole(u.id, u.role);
                    const isUnassigned = effRole === 'unassigned';
                    const roleText = isUnassigned
                      ? 'Chưa được cấp quyền'
                      : ROLE_META[effRole].label;

                    return (
                      <tr key={u.id} className="transition-colors hover:bg-subtle/40">
                        <td className="px-4 py-3">
                          <p className="text-xs font-bold text-ink sm:text-sm">{u.fullName}</p>
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            {u.employeeCode} • {u.email}
                          </p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="font-semibold text-ink">{u.title}</p>
                          <p className="mt-0.5 text-ink-secondary">{u.unitName}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold',
                              ROLE_BADGE_STYLES[effRole],
                            )}
                          >
                            <Lock className="h-3 w-3 shrink-0" />
                            <span>{roleText}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {isUnassigned ? (
                            <a
                              href={schoolPortalUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                            >
                              Cấp quyền tại Server Trường
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ) : (
                            <Button size="sm" onClick={() => void handleStaffLogin(u.id)}>
                              <span>Đăng nhập ({ROLE_META[effRole].shortLabel})</span>
                              <ArrowRight className="h-3.5 w-3.5" />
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

        {/* External Partner OTP Bar */}
        <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-4 sm:flex-row sm:items-center dark:border-indigo-900 dark:bg-indigo-950/30">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <KeyRound className="h-4 w-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-ink sm:text-sm">
                Cổng Đối tác / Bên B (Giảng viên thỉnh giảng ngoài trường & Nhà thầu)
              </p>
              <p className="text-xs text-ink-secondary">
                Không cần tài khoản nội bộ — xác thực bằng Mã liên kết mời (Token) và mã OTP 6 chữ số.
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handlePartnerPortal}>
            <span>Mở Cổng Đối tác (OTP)</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </main>
    </div>
  );
}
