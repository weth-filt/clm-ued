import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ExternalLink,
  GraduationCap,
  KeyRound,
  Layers,
  Moon,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ROLE_META } from '@/mock/data';
import type { UserProfile, UserRole } from '@/types/clm';
import type { AssignableRole } from '@/types/dynamic';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/FormControls';
import { cn } from '@/utils/cn';
import { getSchoolPortalUrl, isLocalDevHost } from '@/utils/portalEnv';

const ROLE_PILL_STYLES: Record<Exclude<AssignableRole, 'unassigned' | 'partner'>, { label: string; portal: string; cls: string }> = {
  creator: {
    label: 'Người tạo',
    portal: 'Cổng Cán bộ Khởi tạo',
    cls: 'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-200',
  },
  reviewer: {
    label: 'Thẩm định',
    portal: 'Cổng Thẩm định Pháp chế & KH-TC',
    cls: 'border-violet-200 bg-violet-50 text-violet-800 dark:border-violet-800 dark:bg-violet-950/60 dark:text-violet-200',
  },
  approver: {
    label: 'Ban Giám hiệu',
    portal: 'Cổng Điều hành & Phê duyệt',
    cls: 'border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200',
  },
  manager: {label:'Quản lý hệ thống',portal:'Cổng cấu hình nghiệp vụ',cls:'border-blue-200 bg-blue-50 text-blue-800'},
  admin: {
    label: 'Quản trị viên',
    portal: 'Trung tâm Quản trị Hệ thống',
    cls: 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
  },
};

function getInitials(fullName: string): string {
  const cleaned = fullName.replace(/^(PGS\.TS\.|TS\.|ThS\.|CN\.)\s*/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'CB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function LoginPage() {
  const {
    users,
    roleAssignments,
    loginAsStaff,
    loginWithCredentials,
    loginAsRole,
    theme,
    toggleTheme,
  } = useClm();
  const navigate = useNavigate();

  const internalStaff = useMemo(
    () => users.filter((u) => u.role !== 'partner' && u.role !== 'admin'),
    [users],
  );

  const getEffectiveRole = (u: UserProfile): AssignableRole => {
    if (u.id === 'cb-admin-co') return 'admin';
    return roleAssignments[u.id]?.assignedRole ?? u.role;
  };

  const assignedStaff = useMemo(
    () => internalStaff.filter((u) => getEffectiveRole(u) !== 'unassigned' && u.status==='active' && !u.managedAccount && getEffectiveRole(u)!=='manager'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [internalStaff, roleAssignments],
  );

  const defaultStaff =
    assignedStaff.find((u) => getEffectiveRole(u) === 'creator') ?? assignedStaff[0];

  const [identifier, setIdentifier] = useState<string>(defaultStaff?.employeeCode ?? 'UED-KTIN-018');
  const [password, setPassword] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [roleTab, setRoleTab] = useState<'all' | 'creator' | 'reviewer' | 'approver' | 'admin'>('all');

  const schoolPortalUrl = getSchoolPortalUrl();
  const isLocal = isLocalDevHost();

  const matchedAccount = useMemo(() => {
    const q = identifier.trim().toLowerCase();
    if (!q) return null;
    return (
      internalStaff.find(
        (u) =>
          u.username?.toLowerCase() === q ||
          u.employeeCode.toLowerCase() === q ||
          u.email.toLowerCase() === q ||
          u.id.toLowerCase() === q,
      ) ?? null
    );
  }, [identifier, internalStaff]);

  const matchedEffectiveRole = matchedAccount ? getEffectiveRole(matchedAccount) : null;

  const displayedQuickAccounts = useMemo(() => {
    return assignedStaff.filter((u) => {
      const r = getEffectiveRole(u);
      if (roleTab === 'all') return true;
      return r === roleTab;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignedStaff, roleTab, roleAssignments]);

  const enterStaffPortal = async (staffId: string) => {
    setFormError(null);
    const grantedRole = await loginAsStaff(staffId, true);
    if (grantedRole) {
      navigate(ROLE_META[grantedRole].defaultRoute);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!identifier.trim()) {
      setFormError('Vui lòng nhập Mã viên chức hoặc Email trường.');
      return;
    }

    if (!matchedAccount || matchedAccount.managedAccount || matchedEffectiveRole==='manager') {
      try { const r=await loginWithCredentials(identifier,password); if(r!=='admin')navigate(ROLE_META[r].defaultRoute); } catch(err){setFormError(err instanceof Error ? err.message : 'Đăng nhập thất bại.');} return;
    }

    if (matchedEffectiveRole === 'unassigned') {
      setFormError('Tài khoản này chưa được Admin phân công vai trò hợp đồng trên Server Trường.');
      return;
    }

    await enterStaffPortal(matchedAccount.id);
  };

  const handlePartnerPortal = () => {
    loginAsRole('partner', { lockRole: true });
    navigate(ROLE_META.partner.defaultRoute);
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      {/* Clean Minimal Header */}
      <header className="sticky top-0 z-40 border-b border-line/80 bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold tracking-tight text-ink">CLM – UED</span>
              <span className="block text-[11px] text-ink-secondary">
                Hệ thống Quản lý Hợp đồng • Trường ĐH Sư phạm – ĐH Đà Nẵng
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/architecture"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-medium text-ink-secondary hover:bg-subtle hover:text-ink"
            >
              <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline">Sơ đồ Kiến trúc</span>
            </Link>

            <a
              href={schoolPortalUrl}
              target={isLocal ? '_blank' : undefined}
              rel={isLocal ? 'noreferrer' : undefined}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-primary/30 bg-primary-subtle/60 px-3 text-xs font-semibold text-primary hover:bg-primary-subtle"
            >
              <span>Server Trường (Cấp quyền)</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Chuyển đổi giao diện Sáng/Tối"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink cursor-pointer"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Split Portal Container */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-8 sm:px-6 lg:py-12">
        <div className="grid w-full grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Real Clean Login Form */}
          <section className="rounded-3xl border border-line bg-surface p-6 shadow-sm sm:p-8 lg:col-span-5">
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                Đăng nhập cổng hợp đồng
              </h1>
              <p className="text-xs leading-relaxed text-ink-secondary sm:text-sm">
                Hệ thống tự động nhận diện vai trò đã được cấp và mở thẳng không gian làm việc tương ứng.
              </p>
            </div>

            <form onSubmit={(e) => void handleFormSubmit(e)} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="login-id" className="block text-xs font-semibold text-ink">
                  Mã viên chức hoặc Email trường
                </label>
                <Input
                  id="login-id"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setFormError(null);
                  }}
                  placeholder="VD: UED-KTIN-018 hoặc email@..."
                  className="h-11 rounded-xl text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-pw" className="block text-xs font-semibold text-ink">
                  Mật khẩu
                </label>
                <Input
                  id="login-pw"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu..."
                  className="h-11 rounded-xl text-sm"
                />
              </div>

              {/* Clean Live Destination Preview */}
              {matchedAccount && matchedEffectiveRole && matchedEffectiveRole !== 'unassigned' && matchedEffectiveRole !== 'partner' && (
                <div className="rounded-2xl border border-line bg-subtle/50 p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <UserCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                      {matchedAccount.fullName}
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
                        ROLE_PILL_STYLES[matchedEffectiveRole as Exclude<UserRole, 'partner'>].cls,
                      )}
                    >
                      {ROLE_PILL_STYLES[matchedEffectiveRole as Exclude<UserRole, 'partner'>].label}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-secondary">
                    Chuyển thẳng tới:{' '}
                    <strong className="text-primary">
                      {ROLE_PILL_STYLES[matchedEffectiveRole as Exclude<UserRole, 'partner'>].portal}
                    </strong>
                  </p>
                </div>
              )}

              {formError && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  {formError}
                </div>
              )}

              <Button type="submit" size="lg" className="w-full rounded-xl">
                <span>Đăng nhập vào trang làm việc</span>
                <ArrowRight className="h-4 w-4" />
              </Button>
            </form>

            {/* Partner OTP Separate Clean Box */}
            <div className="mt-6 border-t border-line pt-5">
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-3.5 dark:border-indigo-900 dark:bg-indigo-950/25">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                    <KeyRound className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-ink">Đối tác & Giảng viên thỉnh giảng</p>
                    <p className="truncate text-[11px] text-ink-secondary">
                      Xác thực bằng mã mời & OTP 6 số
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm" onClick={handlePartnerPortal} className="shrink-0 rounded-xl">
                  <span>Cổng OTP</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </section>

          {/* Right Column: Clean, Airy Quick Role Selector (For Team & Instructor Testing) */}
          <section className="space-y-4 lg:col-span-7">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-ink">
                  Chọn nhanh tài khoản theo vai trò
                </h2>
                <p className="text-xs text-ink-secondary">
                  Bấm vào bất kỳ cán bộ nào để vào thẳng trang giao diện được thiết kế riêng cho vai trò đó.
                </p>
              </div>
            </div>

            {/* Clean Role Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', 'Tất cả vai trò'],
                  ['creator', 'Người tạo'],
                  ['reviewer', 'Thẩm định'],
                  ['approver', 'Ban Giám hiệu'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setRoleTab(key)}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    roleTab === key
                      ? 'bg-primary text-primary-foreground shadow-2xs'
                      : 'border border-line bg-surface text-ink-secondary hover:bg-subtle hover:text-ink',
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Spacious Staff Cards Grid */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {displayedQuickAccounts.map((u) => {
                const effRole = getEffectiveRole(u);
                if (effRole === 'unassigned' || effRole === 'partner') return null;
                const roleCfg = ROLE_PILL_STYLES[effRole];

                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setIdentifier(u.employeeCode);
                      void enterStaffPortal(u.id);
                    }}
                    className="group flex flex-col justify-between gap-3 rounded-2xl border border-line bg-surface p-4 text-left shadow-2xs transition-all hover:border-primary/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none cursor-pointer"
                  >
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-xs font-bold text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                          {getInitials(u.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="line-clamp-1 text-sm font-semibold text-ink group-hover:text-primary transition-colors">
                            {u.fullName}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-ink-muted">
                            {u.employeeCode}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-line/70 pt-2.5">
                      <span className="flex items-center gap-1.5 truncate text-xs text-ink-secondary">
                        <Building2 className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                        <span className="truncate">{u.unitName}</span>
                      </span>
                      <span className={cn('shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold', roleCfg.cls)}>
                        {roleCfg.label}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <p className="pt-1 text-xs text-ink-secondary">
              Cần đổi quyền của cán bộ hoặc bật/tắt vắng mặt Ban Giám hiệu? Mở{' '}
              <a
                href={schoolPortalUrl}
                target={isLocal ? '_blank' : undefined}
                rel={isLocal ? 'noreferrer' : undefined}
                className="font-semibold text-primary hover:underline"
              >
                Server Trường (Admin Phân quyền) ↗
              </a>
            </p>
          </section>
        </div>
      </main>
    </div>
  );
}
