import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  ExternalLink,
  GitBranch,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { formatDateTimeVi } from '@/utils/format';
import { getSchoolPortalUrl, isLocalDevHost } from '@/utils/portalEnv';

export function AdminOverviewPage() {
  const { users, departments, templates, approvalMatrix, auditLogs } = useClm();
  const navigate = useNavigate();

  const activeUsers = users.filter((u) => u.status === 'active').length;
  const schoolPortalUrl = getSchoolPortalUrl();
  const isLocal = isLocalDevHost();

  return (
    <div className="space-y-7">
      {/* Dedicated Admin Control Banner */}
      <div className="flex flex-col gap-4 rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/80 via-surface to-surface p-6 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-900/60 dark:from-emerald-950/25">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-emerald-100/90 px-3 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
            Trung tâm Quản trị Hệ thống • Phân tách độc lập với luồng ký duyệt
          </span>
          <div className="flex items-center gap-2 pt-1">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Cấu hình Hệ thống & Phân quyền Nhân sự
            </h1>
            <HelpPopover title="Vai trò của Quản trị viên (Admin)" align="start">
              <p>
                Quản lý Kho Nhân sự độc lập chuẩn HEMIS, cấp quyền vai trò cho từng cán bộ, thiết lập điều khoản chuẩn
                cho các mẫu hợp đồng và giám sát nhật ký hệ thống.
              </p>
            </HelpPopover>
          </div>
        </div>

        <a
          href={schoolPortalUrl}
          target={isLocal ? '_blank' : undefined}
          rel={isLocal ? 'noreferrer' : undefined}
          className="inline-flex h-10 items-center gap-2 rounded-xl bg-primary px-4 text-xs font-semibold text-primary-foreground shadow-xs hover:opacity-90"
        >
          <span>Mở trang Server Trường (Cấp quyền)</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* 4 Clean Admin Metrics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Nhân sự đã cấp quyền</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                {activeUsers} / {users.length}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">{departments.length} đơn vị trực thuộc</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Mẫu hợp đồng chuẩn</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{templates.length}</p>
              <p className="mt-1 text-[11px] text-ink-muted">Đã ẩn danh & khóa điều khoản</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Ngưỡng ma trận duyệt</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{approvalMatrix.length}</p>
              <p className="mt-1 text-[11px] text-ink-muted">Tự định tuyến theo giá trị HĐ</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
              <GitBranch className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Nhật ký Audit SHA-256</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {auditLogs.length}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">Lưu vết bất biến</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Activity className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Admin Action Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex-row items-center justify-between py-4">
            <CardTitle className="flex items-center gap-2 text-sm">
              <Building2 className="h-4 w-4 text-primary" />
              Kho Nhân sự HEMIS & Vai trò
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/users')}>
              <span>Mở</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between py-4">
            <CardTitle className="flex items-center gap-2 text-sm">
              <SlidersHorizontal className="h-4 w-4 text-primary" />
              Tùy chỉnh {templates.length} Mẫu hợp đồng
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/templates')}>
              <span>Mở</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between py-4">
            <CardTitle className="flex items-center gap-2 text-sm">
              <GitBranch className="h-4 w-4 text-primary" />
              Ma trận phân cấp duyệt
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/approval-matrix')}>
              <span>Mở</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Audit Logs */}
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Hoạt động hệ thống gần đây</CardTitle>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/audit-logs')}>
            Xem toàn bộ nhật ký
          </Button>
        </CardHeader>
        <CardContent className="divide-y divide-line p-0">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex flex-col gap-1 px-6 py-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
              <div>
                <span className="font-semibold text-ink">{log.actorName}</span>{' '}
                <span className="text-ink-muted">({log.actorRole})</span> —{' '}
                <span className="font-medium text-primary">{log.action}</span>{' '}
                <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink tabular-nums">
                  {log.targetCode}
                </span>
                <p className="mt-0.5 text-ink-secondary">{log.detail}</p>
              </div>
              <span className="shrink-0 text-[11px] text-ink-muted tabular-nums">
                {formatDateTimeVi(log.timestamp)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
