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
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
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

const WORKSPACE_META: Record<
  UserRole,
  {
    portalTitle: string;
    roleChip: string;
    chipClass: string;
    topBorderClass: string;
    guideTitle: string;
    bullets: string[];
  }
> = {
  creator: {
    portalTitle: 'Cổng Cán bộ Khởi tạo',
    roleChip: 'Người tạo',
    chipClass:
      'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200',
    topBorderClass: 'border-t-[3px] border-t-blue-700 dark:border-t-blue-500',
    guideTitle: 'Không gian Người tạo hợp đồng',
    bullets: [
      'Khởi tạo hợp đồng từ 03 mẫu chuẩn của Trường (đã ẩn danh) hoặc tải tệp hợp đồng theo mẫu đối tác.',
      'Gửi liên kết kèm mã OTP 6 số để Bên B điền thông tin được cấp phép trực tuyến.',
      'Theo dõi tiến độ xử lý hồ sơ và cập nhật chứng từ tại mục Mốc nghĩa vụ.',
    ],
  },
  reviewer: {
    portalTitle: 'Cổng Thẩm định Nghiệp vụ',
    roleChip: 'Thẩm định',
    chipClass:
      'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200',
    topBorderClass: 'border-t-[3px] border-t-violet-700 dark:border-t-violet-500',
    guideTitle: 'Không gian Pháp chế & Kế hoạch - Tài chính',
    bullets: [
      'Rà soát căn cứ pháp lý, nguồn kinh phí và đối chiếu bản in A4 trên cùng một màn hình.',
      'Xem xét Đề nghị ngoại lệ: Chấp nhận (tự sinh phiên bản mới v1.x) hoặc Từ chối.',
      'Trả hồ sơ về đơn vị kèm góp ý chi tiết, hoặc chuyển trình Ban Giám hiệu phê duyệt.',
    ],
  },
  approver: {
    portalTitle: 'Cổng Điều hành Ban Giám hiệu',
    roleChip: 'Ban Giám hiệu',
    chipClass:
      'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
    topBorderClass: 'border-t-[3px] border-t-amber-600 dark:border-t-amber-500',
    guideTitle: 'Không gian Phê duyệt & Báo cáo Lãnh đạo',
    bullets: [
      'Xem tóm tắt điều hành và quyết định Phê duyệt / Từ chối theo ma trận phân cấp giá trị.',
      'Tự động áp dụng quy tắc ủy quyền Phó Hiệu trưởng ký thay khi Hiệu trưởng công tác vắng mặt.',
      'Tra cứu báo cáo tổng hợp toàn trường và đồng bộ hợp đồng sang chuẩn HEMIS V2.0.',
    ],
  },
  manager: { portalTitle: 'Quản lý hệ thống', roleChip: 'Quản lý hệ thống', chipClass: 'border-blue-200 bg-blue-50 text-blue-800', topBorderClass: 'border-t-[3px] border-t-blue-700', guideTitle: 'Cấu hình nghiệp vụ', bullets: ['Quản lý mẫu hợp đồng và ma trận phê duyệt theo phân quyền.'] },
  admin: {
    portalTitle: 'Trung tâm Quản trị Hệ thống',
    roleChip: 'Quản trị viên',
    chipClass:
      'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
    topBorderClass: 'border-t-[3px] border-t-emerald-700 dark:border-t-emerald-500',
    guideTitle: 'Không gian Quản trị Hệ thống',
    bullets: [
      'Kết nối Kho Nhân sự độc lập chuẩn HEMIS và phân công vai trò thực thi cho từng cán bộ.',
      'Chỉ quản lý tài khoản và phân quyền.',
      'Giám sát sổ nhật ký hệ thống (Audit Log SHA-256).',
    ],
  },
  partner: {
    portalTitle: 'Cổng Đối tác & Thỉnh giảng',
    roleChip: 'Đối tác Bên B',
    chipClass:
      'border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-200',
    topBorderClass: 'border-t-[3px] border-t-indigo-600 dark:border-t-indigo-500',
    guideTitle: 'Không gian Đối tác / Bên B',
    bullets: [
      'Xác thực nhanh bằng Mã liên kết mời (Token) và mã OTP 6 chữ số.',
      'Điền các trường thông tin Bên B và gửi Đề nghị ngoại lệ nếu cần thương lượng điều khoản.',
    ],
  },
};

function getAvatarInitials(fullName: string): string {
  const cleaned = fullName.replace(/^(PGS\.TS\.|TS\.|ThS\.|CN\.)\s*/i, '').trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'U';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[words.length - 1][0]).toUpperCase();
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    currentRole,
    currentUser,
    can,
    logout,
    theme,
    toggleTheme,
    contracts,
    obligations,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    toasts,
    dismissToast,
  } = useClm();

  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const [quickSearch, setQuickSearch] = React.useState('');
  const navigate = useNavigate();

  const ws = WORKSPACE_META[currentRole];
  const schoolPortalUrl = getSchoolPortalUrl();
  const schoolPortalLabel = isLocalDevHost()
    ? 'Server Trường (localhost:8080)'
    : 'Server Trường (Cấp quyền)';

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

  const allNavItems: NavItem[] = React.useMemo(() => {
    switch (currentRole) {
      case 'creator':
        return [
          { label: 'Bàn làm việc', to: '/dashboard', icon: LayoutDashboard },
          { label: 'Hợp đồng đơn vị', to: '/contracts', icon: FileText },
          { label: 'Soạn hợp đồng', to: '/contracts/new', icon: FilePlus2 },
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
            label: 'Chờ thẩm định',
            to: '/review/queue',
            icon: Scale,
            badgeCount: pendingReviewCount,
          },
          { label: 'Tra cứu sổ HĐ', to: '/contracts', icon: FileSpreadsheet },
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
            label: 'Trình phê duyệt',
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
          { label: 'Quản lý tài khoản', to: '/admin/users', icon: Users },
          { label: 'Phân quyền', to: '/admin/permissions', icon: ShieldCheck },
          { label: 'Lịch sử cấp quyền', to: '/admin/audit-logs', icon: Activity },
        ];
      case 'manager':
        return [
          { label: 'Mẫu hợp đồng', to: '/manager/templates', icon: SlidersHorizontal },
          { label: 'Ma trận duyệt', to: '/manager/approval-matrix', icon: GitBranch },
        ];
      default:
        return [];
    }
  }, [currentRole, pendingReviewCount, pendingApprovalCount, alertObligationCount]);

  const navItems=allNavItems.filter(item=>item.to==='/obligations'?can('milestone.read'):item.to==='/reports'?can('report.read'):true);
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = quickSearch.trim();
    if (!q) return;
    if (currentRole === 'approver'&&can('report.read')) {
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

  // Dedicated External Partner Portal Shell
  if (currentRole === 'partner') {
    return (
      <div className="flex min-h-screen flex-col bg-canvas text-ink">
        <header
          className={cn(
            'sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur',
            ws.topBorderClass,
          )}
        >
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <Link to="/partner/verify" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                  <GraduationCap className="h-4 w-4" />
                </div>
                <div>
                  <span className="block text-sm font-bold text-ink">CLM – UED</span>
                  <span className="block text-[11px] font-medium text-ink-secondary">
                    {ws.portalTitle}
                  </span>
                </div>
              </Link>
              <HelpPopover title={ws.guideTitle} align="start">
                <ul className="list-disc space-y-1.5 pl-4">
                  {ws.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </HelpPopover>
            </div>

            <div className="flex items-center gap-2">
              <span className={cn('hidden rounded-full border px-3 py-1 text-xs font-semibold sm:inline-flex', ws.chipClass)}>
                {ws.roleChip}
              </span>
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
                <span>Thoát cổng</span>
              </Button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6">{children}</main>
        <ToastStack toasts={toasts} onDismiss={dismissToast} />
      </div>
    );
  }

  // Dedicated Role-Tailored Workspace Shell (Creator / Reviewer / Approver / Admin)
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header
        className={cn(
          'sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur',
          ws.topBorderClass,
        )}
      >
        <div className="mx-auto flex h-16 max-w-[1340px] items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left: Brand + Role Portal Name + Navigation */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Mở menu điều hướng"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink-secondary hover:bg-subtle lg:hidden cursor-pointer"
            >
              <Menu className="h-4 w-4" />
            </button>

            <Link
              to={ROLE_META[currentRole].defaultRoute}
              className="flex shrink-0 items-center gap-2.5 rounded-xl py-1 pr-2 focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
                <GraduationCap className="h-4.5 w-4.5" />
              </div>
              <div className="leading-tight">
                <span className="block text-sm font-bold tracking-tight text-ink">CLM – UED</span>
                <span className="hidden text-[11px] font-medium text-ink-secondary sm:block">
                  {ws.portalTitle}
                </span>
              </div>
            </Link>

            <div className="hidden h-6 w-[1px] bg-line lg:block" aria-hidden="true" />

            {/* Clean Role-Specific Navigation Tabs */}
            <nav aria-label="Điều hướng vai trò" className="hidden items-center gap-1 lg:flex">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/contracts' || item.to === '/dashboard' || item.to === '/approvals'}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-semibold whitespace-nowrap transition-colors',
                        isActive
                          ? 'bg-primary text-primary-foreground shadow-2xs'
                          : 'text-ink-secondary hover:bg-subtle hover:text-ink',
                      )
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                    {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                      <span className="rounded-full bg-amber-500/25 px-1.5 py-0.5 text-[11px] font-bold tabular-nums text-current">
                        {item.badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Right: Clean Search + Help + Notifications + Theme + Profile + Logout */}
          <div className="flex shrink-0 items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="relative hidden xl:block">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <input
                type="search"
                value={quickSearch}
                onChange={(e) => setQuickSearch(e.target.value)}
                placeholder="Tìm nhanh mã HĐ, đối tác..."
                className="h-9 w-48 rounded-xl border border-line bg-subtle/50 pr-3 pl-8.5 text-xs text-ink transition-all placeholder:text-ink-muted focus:w-60 focus:border-primary focus:bg-surface focus:outline-none"
              />
            </form>

            <HelpPopover title={ws.guideTitle} align="end">
              <ul className="list-disc space-y-1.5 pl-4">
                {ws.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </HelpPopover>

            {/* Notifications */}
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label="Thông báo"
                  className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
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
                  className="z-50 w-[340px] max-w-[92vw] rounded-2xl border border-line bg-surface shadow-xl focus:outline-none"
                >
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <p className="text-xs font-semibold text-ink">Thông báo của bạn</p>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline cursor-pointer"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Đánh dấu đã đọc
                      </button>
                    )}
                  </div>
                  <div className="max-h-80 divide-y divide-line overflow-y-auto">
                    {roleNotifications.length === 0 ? (
                      <p className="p-6 text-center text-xs text-ink-muted">Chưa có thông báo mới.</p>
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
                            'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors hover:bg-subtle/70 cursor-pointer',
                            !noti.read && 'bg-primary-subtle/35',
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
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Clean Profile Chip & Quick Navigation Popover */}
            <Popover.Root>
              <Popover.Trigger asChild>
                <button
                  type="button"
                  aria-label="Hồ sơ cán bộ đang đăng nhập"
                  className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-surface px-2.5 text-xs font-medium text-ink hover:bg-subtle cursor-pointer"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-primary/10 text-[11px] font-bold text-primary">
                    {getAvatarInitials(currentUser.fullName)}
                  </span>
                  <span className={cn('hidden rounded-full border px-2 py-0.5 text-[11px] font-semibold md:inline-block', ws.chipClass)}>
                    {ws.roleChip}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                </button>
              </Popover.Trigger>
              <Popover.Portal>
                <Popover.Content
                  align="end"
                  sideOffset={8}
                  className="z-50 w-72 max-w-[92vw] space-y-3 rounded-2xl border border-line bg-surface p-4 text-xs shadow-xl focus:outline-none"
                >
                  <div className="space-y-1 border-b border-line pb-3">
                    <span className={cn('inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', ws.chipClass)}>
                      {ROLE_META[currentRole].label}
                    </span>
                    <p className="pt-1 text-sm font-semibold text-ink">{currentUser.fullName}</p>
                    <p className="text-[11px] text-ink-secondary tabular-nums">
                      {currentUser.employeeCode} • {currentUser.title}
                    </p>
                    <p className="flex items-center gap-1.5 text-[11px] text-ink-secondary">
                      <Building2 className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                      <span>{currentUser.unitName}</span>
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <Link
                      to="/architecture"
                      className="flex w-full items-center justify-between rounded-xl border border-line bg-subtle/40 px-3 py-2 font-medium text-ink hover:bg-subtle transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                        Sơ đồ Kiến trúc & Tiến trình
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                    </Link>
                    <a
                      href={schoolPortalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex w-full items-center justify-between rounded-xl border border-line bg-subtle/40 px-3 py-2 font-medium text-ink hover:bg-subtle transition-colors"
                    >
                      <span>{schoolPortalLabel}</span>
                      <ExternalLink className="h-3.5 w-3.5 text-ink-muted" />
                    </a>
                  </div>

                  <Button variant="outline" size="sm" className="w-full text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40" onClick={handleLogout}>
                    <LogOut className="h-3.5 w-3.5" />
                    Đăng xuất / Đổi tài khoản
                  </Button>
                </Popover.Content>
              </Popover.Portal>
            </Popover.Root>

            {/* Clean 1-click Logout */}
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-ink-secondary transition-colors hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:hover:border-red-900 dark:hover:bg-red-950/50 dark:hover:text-red-300 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/50" onClick={() => setMobileMenuOpen(false)} />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col bg-surface shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-line px-4">
              <div>
                <span className="block font-bold text-ink">CLM – UED</span>
                <span className="text-[11px] text-ink-secondary">{ws.portalTitle}</span>
              </div>
              <button
                type="button"
                aria-label="Đóng menu"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-ink-secondary hover:bg-subtle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="border-b border-line bg-subtle/40 px-4 py-3 text-xs">
              <span className={cn('inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', ws.chipClass)}>
                {ws.roleChip}
              </span>
              <p className="mt-1.5 truncate font-semibold text-ink">{currentUser.fullName}</p>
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
                <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                <input
                  type="search"
                  value={quickSearch}
                  onChange={(e) => setQuickSearch(e.target.value)}
                  placeholder="Tìm mã HĐ, đối tác..."
                  className="h-9 w-full rounded-xl border border-line bg-subtle/60 pr-3 pl-8.5 text-xs text-ink"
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
                        'flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium',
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
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line py-2 text-xs font-medium text-ink hover:bg-subtle"
              >
                <Layers className="h-3.5 w-3.5 text-primary" />
                Sơ đồ Kiến trúc & Tiến trình
              </Link>
              <a
                href={schoolPortalUrl}
                target="_blank"
                rel="noreferrer"
                className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-line py-2 text-xs font-medium text-ink hover:bg-subtle"
              >
                <ExternalLink className="h-3.5 w-3.5 text-primary" />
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

      {/* Spacious Role Workspace */}
      <main className="mx-auto w-full max-w-[1320px] flex-1 px-4 py-7 sm:px-6 lg:py-8">{children}</main>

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
            'flex items-start justify-between gap-3 rounded-2xl border bg-surface p-4 shadow-lg',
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
