import { useNavigate } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Building2,
  GitBranch,
  Lock,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { formatDateTimeVi } from '@/utils/format';

export function AdminOverviewPage() {
  const { users, departments, templates, approvalMatrix, auditLogs } = useClm();
  const navigate = useNavigate();

  const activeUsers = users.filter((u) => u.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Tổng quan Quản trị Hệ thống</h1>
        <HelpPopover title="Nguyên tắc phân tách trách nhiệm (Admin)" align="start">
          <p>
            Tài khoản <strong>Admin Trường</strong> quản lý Kho Nhân sự độc lập, phân công vai trò RBAC, cấu hình mẫu hợp
            đồng, ma trận duyệt và tra cứu Audit Log.
          </p>
          <p>
            Theo nguyên tắc kiểm soát nội bộ, Admin <strong>không trực tiếp tạo, sửa nội dung hay phê duyệt</strong> hợp
            đồng nghiệp vụ.
          </p>
        </HelpPopover>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Tài khoản đang hoạt động</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">
                {activeUsers} / {users.length}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">{departments.length} đơn vị trực thuộc</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Mẫu hợp đồng điện tử</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{templates.length}</p>
              <p className="mt-1 text-[11px] text-ink-muted">100% có khóa điều khoản cố định</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
              <SlidersHorizontal className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Quy tắc ma trận duyệt</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{approvalMatrix.length}</p>
              <p className="mt-1 text-[11px] text-ink-muted">Theo loại HĐ & ngưỡng giá trị VNĐ</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
              <GitBranch className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Bản ghi Audit Log bất biến</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {auditLogs.length}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">Kiểm toàn vẹn SHA-256</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <Activity className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Admin Modules */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between py-4">
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              Kho Nhân sự & Phân bổ Vai trò
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/users')}>
              Quản lý
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between py-4">
            <CardTitle className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-primary" />
              Cấu hình {templates.length} mẫu hợp đồng chuẩn
            </CardTitle>
            <Button size="sm" variant="outline" onClick={() => navigate('/admin/templates')}>
              Cấu hình
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
        </Card>
      </div>

      {/* Recent Audit Logs */}
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-3">
          <CardTitle>Hoạt động gần nhất (Audit Log)</CardTitle>
          <Button size="sm" variant="outline" onClick={() => navigate('/admin/audit-logs')}>
            Xem tất cả
          </Button>
        </CardHeader>
        <CardContent className="divide-y divide-line p-0">
          {auditLogs.slice(0, 5).map((log) => (
            <div key={log.id} className="flex flex-col gap-1 px-5 py-3 text-xs sm:flex-row sm:items-center sm:justify-between">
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
