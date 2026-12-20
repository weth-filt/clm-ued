import * as React from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import * as Popover from '@radix-ui/react-popover';
import {
  Activity,
  BarChart3,
  Bell,
  Building2,
  CalendarClock,
  CheckCheck,
  ChevronDown,
  ExternalLink,
  FilePlus2,
  FileSpreadsheet,
  FileText,
  GitBranch,
  GraduationCap,
  KeyRound,
  Layers,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Menu,
  Moon,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  User,
  Users,
  X,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { UserRole } from '@/types/clm';
import { cn } from '@/utils/cn';
import { formatDateTimeVi } from '@/utils/format';
import { Button } from '@/components/ui/Button';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { getSchoolPortalUrl, isLocalDevHost } from '@/utils/portalEnv';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badgeCount?: number;
}

const ROLE_GUIDE: Record<UserRole, { title: string; bullets: string[] }> = {
  creator: {
    title: 'Hướng dẫn vai trò Người tạo',
    bullets: [
      'Khởi tạo hợp đồng từ 03 mẫu chuẩn đã ẩn danh hoặc đăng ký hợp đồng theo mẫu đối tác.',
      'Phát hành Link mời + mã OTP 6 số để Bên B tự điền thông tin được cấp phép.',
      'Theo dõi tiến độ thẩm định, ký kết và cập nhật chứng từ tại mục Mốc nghĩa vụ.',
    ],
  },
  reviewer: {
    title: 'Hướng dẫn vai trò Thẩm định',
    bullets: [
      'Rà soát thông tin pháp lý, tài chính và các điều khoản cố định bị khóa cứng.',
      'Xử lý Đề nghị ngoại lệ: Chấp nhận (tự sinh phiên bản mới v1.x) hoặc Từ chối (giữ nguyên điều khoản chuẩn).',
      'Trả lại hồ sơ kèm lý do bắt buộc nếu thiếu căn cứ, hoặc chuyển trình Ban Giám hiệu.',
    ],
  },
  approver: {
    title: 'Hướng dẫn vai trò Người duyệt (BGH)',
    bullets: [
      'Phê duyệt hoặc từ chối hồ sơ theo ma trận phân cấp giá trị; hệ thống tự khóa nút tự duyệt nếu trùng Người tạo.',
      'Quy tắc vắng mặt: Hiệu trưởng vắng → Phó Hiệu trưởng ký thay; cả hai vắng → hồ sơ giữ trạng thái Chờ duyệt.',
      'Đồng bộ hợp đồng sang Kho HEMIS V2.0 (db3 JSON & db16 XML ký số).',
    ],
  },
  admin: {
    title: 'Hướng dẫn vai trò Quản trị (Admin)',
    bullets: [
      'Quản lý Kho Nhân sự độc lập (chuẩn HEMIS), phân công và khóa cứng vai trò từng cán bộ.',
      'Bật/tắt trạng thái công tác (có mặt / vắng mặt) của Hiệu trưởng và Phó Hiệu trưởng.',
      'Tùy biến điều khoản khóa, trường dữ liệu động của mẫu hợp đồng, ma trận duyệt và tra cứu Audit Log.',
    ],
  },
  partner: {
    title: 'Hướng dẫn Cổng Đối tác (OTP)',
    bullets: [
      'Xác thực bằng mã liên kết (Token) và mã OTP 6 chữ số không cần tài khoản nội bộ.',
      'Chỉ điền các trường thông tin được cấp phép; gửi Đề nghị ngoại lệ nếu cần thương lượng điều khoản khóa.',
    ],
  },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentRole,
    currentUser,
    switchRole,
    logout,
    theme,
    toggleTheme,
    simulateLoading,
    setSimulateLoading,
    contracts,
    obligations,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    dismissToast,
    roleLocked,
    authSource,
    backendOnline,
    hrSourceConfig,
  } = useClm();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [quickSearch, setQuickSearch] = React.useState('');
  const navigate = useNavigate();

  const roleNotifications = React.useMemo(
    () => notifications.filter((n) => n.roles.includes(currentRole)),
    [notifications, currentRole],
  );
  const unreadCount = roleNotifications.filter((n) => !n.read).length;

  const pendingReviewCount = contracts.filter((c) => c.status === 'pending_review').length;
  const pendingApprovalCount = contracts.filter((c) => c.status === 'pending_approval').length;
  const alertObligationCount = obligations.filter(
    (o) => o.status === 'overdue' || o.status === 'due_soon',
  ).length;

  const navItems: NavItem[] = React.useMemo(() => {
    switch (currentRole) {
      case 'creator':
        return [
          { label: 'Tổng quan', to: '/dashboard', icon: LayoutDashboard },
          { label: 'Sổ hợp đồng', to: '/contracts', icon: FileText },
          { label: 'Tạo hợp đồng', to: '/contracts/new', icon: FilePlus2 },
          {
            label: 'Mốc nghĩa vụ',
            to: '/obligations',
            icon: CalendarClock,
            badgeCount: alertObligationCount,
          },
        ];
      case 'reviewer':
        return [
          {
            label: 'Thẩm định',
            to: '/review/queue',
            icon: Scale,
            badgeCount: pendingReviewCount,
          },
          { label: 'Sổ hợp đồng', to: '/contracts', icon: FileSpreadsheet },
          {
            label: 'Mốc nghĩa vụ',
            to: '/obligations',
            icon: CalendarClock,
            badgeCount: alertObligationCount,
          },
        ];
      case 'approver':
        return [
          {
            label: 'Chờ phê duyệt',
            to: '/approvals',
            icon: ShieldCheck,
            badgeCount: pendingApprovalCount,
          },
          { label: 'Báo cáo & Sổ ĐK', to: '/reports', icon: BarChart3 },
          {
            label: 'Mốc nghĩa vụ',
            to: '/obligations',
            icon: CalendarClock,
            badgeCount: alertObligationCount,
          },
        ];
      case 'admin':
        return [
          { label: 'Tổng quan', to: '/admin/overview', icon: LayoutDashboard },
          { label: 'Kho HR & Vai trò', to: '/admin/users', icon: Users },
          { label: 'Mẫu hợp đồng', to: '/admin/templates', icon: SlidersHorizontal },
          { label: 'Ma trận duyệt', to: '/admin/approval-matrix', icon: GitBranch },
          { label: 'Audit Log', to: '/admin/audit-logs', icon: Activity },
        ];
      default:
        return [];
    }
  }, [currentRole, pendingReviewCount, pendingApprovalCount, alertObligationCount]);

  const handleRoleChange = (nextRole: UserRole) => {
    switchRole(nextRole);
    setMobileMenuOpen(false);
    navigate(ROLE_META[nextRole].defaultRoute);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (currentRole === 'approver') {
      navigate(`/reports?q=${encodeURIComponent(q)}`);
    } else if (currentRole === 'admin') {
      navigate(`/admin/audit-logs?q=${encodeURIComponent(q)}`);
    } else {
      navigate(`/contracts?q=${encodeURIComponent(q)}`);
    }
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/login');
  };

  const guide = ROLE_GUIDE[currentRole];
  const schoolPortalUrl = getSchoolPortalUrl();
  const schoolPortalLabel = isLocalDevHost()
    ? 'Server Trường (localhost:8080)'
    : 'Server Trường (Admin Phân quyền)';

  // Dedicated External Partner Portal Shell (also sticky top bar)
  if (currentRole === 'partner') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-2.5">
              <Link to="/partner/verify" className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <span className="text-sm font-bold text-ink">Cổng Đối tác CLM – UED</span>
              </Link>
              <HelpPopover title={guide.title} align="start">
                <ul className="list-disc space-y-1 pl-4">
                  {guide.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </HelpPopover>
            </div>

            <div className="flex items-center gap-2">
              {roleLocked ? (
                <div className="hidden items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 sm:flex dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  <Lock className="h-3.5 w-3.5" />
                  <span>{ROLE_META[currentRole].shortLabel}</span>
                </div>
              ) : (
                <div className="hidden items-center gap-1.5 rounded-lg border border-line bg-subtle/70 px-2.5 py-1 text-xs sm:flex">
                  <KeyRound className="h-3.5 w-3.5 text-primary" />
                  <select
                    aria-label="Chuyển đổi vai trò kiểm thử"
                    value={currentRole}
                    onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                    className="bg-transparent font-semibold text-primary focus:outline-none cursor-pointer"
                  >
                    {(Object.keys(ROLE_META) as UserRole[]).map((r) => (
                      <option key={r} value={r} className="bg-surface text-ink">
                        {ROLE_META[r].shortLabel}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <Button
                variant="outline"
                size="icon"
                onClick={toggleTheme}
                aria-label={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
              >
                {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
              </Button>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                <LogOut className="h-3.5 w-3.5" />
                <span>Đăng xuất</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6">{children}</main>
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  // Unified Sticky Top-Bar Workspace Shell (All 4 internal roles)
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Pinned Top Toolbar — Always visible even when scrolling to the bottom */}
      <header className="sticky top-0 z-40 border-b border-line bg-surface/95 shadow-2xs backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-2 px-3 sm:px-5">
          {/* Left: Mobile Trigger + Brand + Primary Horizontal Tabs */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-secondary hover:bg-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              to={ROLE_META[currentRole].defaultRoute}
              className="flex shrink-0 items-center gap-2 rounded-lg py-1 pr-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
                <GraduationCap className="h-4 w-4" />
              </div>
              <span className="text-sm font-bold tracking-tight text-ink">CLM – UED</span>
            </Link>

            <div className="hidden h-5 w-[1px] bg-line lg:block" aria-hidden="true" />

            {/* Primary Top Navigation */}
            <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/contracts' || item.to === '/dashboard' || item.to === '/approvals'}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-xs'
                          : 'text-ink-secondary hover:bg-subtle hover:text-ink',
                      )
                    }
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-amber-900 dark:bg-amber-400/25 dark:text-amber-100">
                        {item.badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Search + Role & Help (?) + Notifications + Theme + Account + Direct Logout */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Quick Search */}
            <form onSubmit={handleSearchSubmit} className="relative hidden xl:block">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Tìm mã HĐ, đối tác..."
                className="h-8 w-44 rounded-lg border border-line bg-subtle/60 pr-2.5 pl-8 text-xs text-ink transition-all placeholder:text-ink-muted focus:w-56 focus:border-primary focus:bg-surface focus:outline-none"
              />
            </form>

            {/* Role Pill or Switcher */}
            {roleLocked ? (
              <div className="hidden items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-[11px] font-semibold text-amber-800 md:flex dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                <Lock className="h-3 w-3 shrink-0" />
                <span>{ROLE_META[currentRole].shortLabel}</span>
              </div>
            ) : (
              <div className="hidden items-center gap-1 rounded-lg border border-primary/30 bg-primary-subtle px-2 py-1 text-xs md:flex">
                <select
                  aria-label="Chuyển đổi vai trò kiểm thử"
                  value={currentRole}
                  onChange={(e) => handleRoleChange(e.target.value as UserRole)}
                  className="bg-transparent text-[11px] font-semibold text-primary focus:outline-none cursor-pointer"
                >
                  {(Object.keys(ROLE_META) as UserRole[]).map((role) => (
                    <option key={role} value={role} className="bg-surface text-ink">
                      {ROLE_META[role].shortLabel}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Contextual Role Guide (?) */}
            <HelpPopover title={guide.title} align="end">
              <ul className="list-disc space-y-1.5 pl-4">
                {guide.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="mt-2 rounded-lg bg-subtle/70 p-2 text-[11px]">
                <strong>Phiên hiện tại:</strong> {ROLE_META[currentRole].label}{' '}
                {roleLocked
                  ? authSource === 'php_lms_sso'
                    ? '(Đồng bộ SSO từ Cổng LMS PHP – đã khóa chuyển vai).'
                    : '(Đã khóa cứng theo phân công của Admin).'
                  : '(Chế độ mở chuyển vai kiểm thử).'}
              </div>
            </HelpPopover>

            {/* Notifications */}
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label="Trung tâm thông báo"
                  className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white tabular-nums">
                      {unreadCount}
                    </span>
                  )}
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-[340px] max-w-[92vw] rounded-xl border border-line bg-surface shadow-xl focus:outline-none"
                >
                  <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                    <p className="text-xs font-semibold text-ink">
                      Thông báo ({ROLE_META[currentRole].shortLabel})
                    </p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Đọc tất cả
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-line overflow-y-auto">
                    {roleNotifications.length === 0 ? (
                      <p className="p-5 text-center text-xs text-ink-muted">Không có thông báo mới.</p>
                    ) : (
                      roleNotifications.map((noti) => (
                        <button
                          key={noti.id}
                          type="button"
                          onClick={() => {
                            markNotificationRead(noti.id);
                            navigate(noti.targetRoute);
                          }}
                          className={cn(
                            'flex w-full flex-col gap-1 px-4 py-2.5 text-left transition-colors hover:bg-subtle/70 cursor-pointer',
                            !noti.read && 'bg-primary-subtle/40',
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-semibold text-ink">{noti.title}</span>
                            {!noti.read && <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary" />}
                          </div>
                          <p className="text-xs leading-relaxed text-ink-secondary">{noti.message}</p>
                          <span className="text-[10px] text-ink-muted tabular-nums">
                            {formatDateTimeVi(noti.timestamp)}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Chuyển sang giao diện tối' : 'Chuyển sang giao diện sáng'}
              title={theme === 'light' ? 'Giao diện tối' : 'Giao diện sáng'}
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Account & System Tools Popover */}
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label="Thông tin tài khoản và công cụ"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 text-primary" />
                  <span className="hidden max-w-[130px] truncate sm:inline">{currentUser.unitName}</span>
                  <ChevronDown className="h-3 w-3 text-ink-muted" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-72 max-w-[92vw] rounded-xl border border-line bg-surface p-3.5 text-xs shadow-xl focus:outline-none space-y-3"
                >
                  <div className="space-y-1 border-b border-line pb-2.5">
                    <p className="font-semibold text-ink">{currentUser.fullName}</p>
                    <p className="text-[11px] text-ink-secondary tabular-nums">
                      {currentUser.employeeCode} • {currentUser.title}
                    </p>
                    <p className="flex items-center gap-1 text-[11px] text-ink-secondary">
                      <Building2 className="h-3 w-3 shrink-0" />
                      <span>{currentUser.unitName}</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span
                        className={cn(
                          'inline-flex items-center rounded px-1.5 py-0.5 text-[10px] font-semibold',
                          backendOnline && hrSourceConfig.connected
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
                        )}
                      >
                        {backendOnline && hrSourceConfig.connected ? 'Kho HR HEMIS: Online' : 'Chế độ cục bộ'}
                      </span>
                      {roleLocked && (
                        <span className="inline-flex items-center gap-1 rounded bg-subtle px-1.5 py-0.5 text-[10px] font-semibold text-ink-secondary">
                          <Lock className="h-2.5 w-2.5" />
                          Khóa vai trò
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Link
                      to="/architecture"
                      className="flex w-full items-center justify-between rounded-lg border border-primary/30 bg-primary-subtle/50 px-2.5 py-2 font-semibold text-primary hover:bg-primary-subtle transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                        Sơ đồ Kiến trúc 3D/2D & Tiến trình
                      </span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Link>
                    <a
                      href={schoolPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-between rounded-lg border border-line bg-subtle/40 px-2.5 py-2 font-medium text-primary hover:bg-primary-subtle transition-colors"
                    >
                      <span>Mở {schoolPortalLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setSimulateLoading(!simulateLoading)}
                      className="flex w-full items-center justify-between rounded-lg border border-line px-2.5 py-1.5 text-ink-secondary hover:bg-subtle cursor-pointer"
                    >
                      <span>Kiểm thử trạng thái tải (Skeleton)</span>
                      <Loader2 className={cn('h-3.5 w-3.5', simulateLoading && 'animate-spin text-primary')} />
                    </button>
                  </div>

                  <Button variant="danger" size="sm" className="w-full" onClick={handleLogout}>
                    <LogOut className="h-3.5 w-3.5" />
                    Đăng xuất / Đổi tài khoản
                  </Button>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            {/* Direct 1-click Logout button always visible on top right */}
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất ngay"
              aria-label="Đăng xuất"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-red-200 bg-red-50/70 px-2.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer (< lg) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-surface shadow-2xl">
            <div className="flex h-14 items-center justify-between border-b border-line px-4">
              <span className="font-bold text-ink">CLM – UED</span>
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-md p-1.5 text-ink-secondary hover:bg-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-line bg-primary-subtle/50 px-4 py-3 text-xs">
              <p className="font-semibold text-primary">{ROLE_META[currentRole].label}</p>
              <p className="mt-0.5 truncate font-medium text-ink">{currentUser.fullName}</p>
              <p className="text-ink-secondary">{currentUser.unitName}</p>
            </div>

            <form
              onSubmit={(e) => {
                handleSearchSubmit(e);
                setMobileMenuOpen(false);
              }}
              className="border-b border-line p-3"
            >
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Tìm mã HĐ, đối tác..."
                  className="h-8.5 w-full rounded-lg border border-line bg-subtle/60 pr-3 pl-8 text-xs text-ink"
                />
              </div>
            </form>

            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/contracts' || item.to === '/dashboard' || item.to === '/approvals'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center justify-between gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium',
                        isActive ? 'bg-primary text-primary-foreground' : 'text-ink-secondary hover:bg-subtle',
                      )
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                        {item.badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="space-y-2 border-t border-line p-3">
              <Link
                to="/architecture"
                onClick={() => setMobileMenuOpen(false)}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-primary/30 bg-primary-subtle/50 py-2 text-xs font-semibold text-primary"
              >
                <Layers className="h-3.5 w-3.5" />
                Sơ đồ Kiến trúc 3D/2D & Tiến trình
              </Link>
              <a
                href={schoolPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-line py-2 text-xs font-medium text-primary hover:bg-primary-subtle"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {schoolPortalLabel}
              </a>
              <Button variant="danger" size="sm" className="w-full" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                Đăng xuất
              </Button>
            </div>
          </aside>
        </div>
      )}

      {/* Full-Width Centered Workspace */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-5 sm:px-6 lg:py-6">{children}</main>

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: { id: string; title: string; description?: string; variant: 'success' | 'info' | 'warning' | 'error' }[];
  onDismiss: (id: string) => void;
}) {
  if (toasts.length === 0) return null;
  return (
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
            onClick={() => onDismiss(t.id)}
            className="rounded p-0.5 text-ink-muted hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
