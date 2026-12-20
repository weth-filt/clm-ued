import { useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, CheckCircle2, ShieldCheck, ShieldOff } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function ApprovalQueuePage() {
  const { contracts, currentUser, leadershipStatus } = useClm();
  const navigate = useNavigate();

  const pendingApprovals = contracts.filter((c) => c.status === 'pending_approval');
  const approvedList = contracts.filter((c) =>
    ['approved', 'signed', 'in_progress', 'liquidated'].includes(c.status),
  );
  const totalPendingValue = pendingApprovals.reduce((sum, c) => sum + c.valueVnd, 0);

  const delegationSummary =
    !leadershipStatus.principalAvailable && !leadershipStatus.vicePrincipalAvailable
      ? 'Cả Hiệu trưởng & Phó Hiệu trưởng đang công tác vắng mặt (hồ sơ giữ chờ phê duyệt)'
      : !leadershipStatus.principalAvailable
        ? 'Hiệu trưởng công tác • Đang kích hoạt ủy quyền Phó Hiệu trưởng ký thay'
        : 'Ban Giám hiệu đang làm việc theo phân cấp chuẩn';

  return (
    <div className="space-y-7">
      {/* Executive Leadership Banner */}
      <div className="flex flex-col gap-4 rounded-3xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 via-surface to-surface p-6 sm:flex-row sm:items-center sm:justify-between dark:border-amber-900/60 dark:from-amber-950/25">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-amber-100/90 px-3 py-0.5 text-xs font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
            Cổng Điều hành Ban Giám hiệu • {delegationSummary}
          </span>
          <div className="flex items-center gap-2 pt-1">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Tờ trình hợp đồng chờ phê duyệt
            </h1>
            <HelpPopover title="Quy tắc phê duyệt & Ủy quyền Ban Giám hiệu" align="start">
              <p>
                • Hồ sơ đã qua Pháp chế & Kế hoạch - Tài chính thẩm định mới chuyển lên danh sách này.
              </p>
              <p>
                • Khi Hiệu trưởng vắng mặt, Phó Hiệu trưởng được mở quyền ký phê duyệt thay; khi cả hai cùng vắng mặt, hồ
                sơ tự động giữ trạng thái chờ duyệt.
              </p>
            </HelpPopover>
          </div>
        </div>

        <Button variant="outline" onClick={() => navigate('/reports')}>
          <BarChart3 className="h-4 w-4" />
          Xem báo cáo toàn trường
        </Button>
      </div>

      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Tờ trình chờ quyết định</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{pendingApprovals.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <ShieldCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <p className="text-xs font-medium text-ink-secondary">Tổng giá trị đang trình duyệt</p>
            <p className="mt-1.5 text-2xl font-bold text-primary tabular-nums">
              {formatCurrencyVnd(totalPendingValue)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Đã phê duyệt & triển khai</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {approvedList.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clean Executive Decision Cards */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách trình Ban Giám hiệu</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingApprovals.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="Không còn tờ trình tồn đọng"
              description="Tất cả hợp đồng trình lên Ban Giám hiệu đã được giải quyết."
            />
          ) : (
            <div className="space-y-4">
              {pendingApprovals.map((c) => {
                const isSelfCreated = c.creatorId === currentUser.id;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-5 rounded-2xl border border-line bg-surface p-5 transition-all hover:border-primary/40 hover:shadow-xs lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-primary tabular-nums">{c.code}</span>
                        <StatusBadge status={c.status} size="sm" />
                        <PriorityBadge priority={c.priority} />
                        <span className="text-xs text-ink-muted">• {c.category}</span>
                      </div>

                      <h3 className="text-base font-semibold text-ink">{c.title}</h3>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-secondary">
                        <span>
                          Đơn vị trình: <strong className="text-ink">{c.unitName}</strong>
                        </span>
                        <span>
                          Đối tác: <strong className="text-ink">{c.partner.name}</strong>
                        </span>
                        <span className="tabular-nums">
                          Thời hạn: {formatDateVi(c.startDate)} → {formatDateVi(c.endDate)}
                        </span>
                      </div>

                      {isSelfCreated && (
                        <div className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                          <ShieldOff className="h-3.5 w-3.5 shrink-0" />
                          Hồ sơ do chính bạn khởi tạo — vui lòng chuyển lãnh đạo khác phê duyệt.
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start gap-2.5 border-t border-line pt-3.5 lg:items-end lg:border-t-0 lg:pt-0 shrink-0">
                      <div className="lg:text-right">
                        <p className="text-[11px] text-ink-muted">Giá trị trình duyệt</p>
                        <p className="text-xl font-bold text-primary tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </p>
                      </div>
                      <Button onClick={() => navigate(`/approvals/${c.id}`)}>
                        <span>{isSelfCreated ? 'Xem chi tiết hồ sơ' : 'Xem tờ trình & Phê duyệt'}</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
