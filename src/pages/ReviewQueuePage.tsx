import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, FileWarning, Scale } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, KpiSkeletonGrid, TableSkeleton } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateTimeVi } from '@/utils/format';

export function ReviewQueuePage() {
  const { contracts, simulateLoading } = useClm();
  const navigate = useNavigate();

  const [tab, setTab] = React.useState<'pending' | 'exceptions' | 'all_reviewed'>('pending');

  const pendingReview = contracts.filter((c) => c.status === 'pending_review');
  const withExceptions = contracts.filter((c) =>
    c.exceptionRequests.some((e) => e.status === 'pending'),
  );
  const reviewedHistory = contracts.filter((c) =>
    ['needs_revision', 'pending_approval', 'approved', 'signed', 'in_progress'].includes(c.status),
  );

  const displayed =
    tab === 'pending' ? pendingReview : tab === 'exceptions' ? withExceptions : reviewedHistory;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Hàng đợi thẩm định</h1>
        <HelpPopover title="Quy trình thẩm định Pháp chế & KH-TC" align="start">
          <p>
            Bộ phận Thẩm định kiểm tra căn cứ pháp lý, nguồn kinh phí và giải quyết các{' '}
            <strong>Đề nghị ngoại lệ</strong> (nếu Bên B xin sửa điều khoản khóa) trước khi trình Ban Giám hiệu ký
            duyệt.
          </p>
        </HelpPopover>
      </div>

      {simulateLoading ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-ink-secondary">Hồ sơ đang chờ thẩm định</p>
                <p className="mt-1.5 text-2xl font-bold text-primary tabular-nums">{pendingReview.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
                <Scale className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-amber-200 dark:border-amber-900">
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">Đề nghị ngoại lệ chờ xử lý</p>
                <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{withExceptions.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-ink-secondary">Đã thẩm định / Đã chuyển duyệt</p>
                <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {reviewedHistory.length}
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                <CheckCircle2 className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader className="flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Danh sách hồ sơ thẩm định</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['pending', `Chờ thẩm định (${pendingReview.length})`],
                ['exceptions', `Có đề nghị ngoại lệ (${withExceptions.length})`],
                ['all_reviewed', `Đã xử lý (${reviewedHistory.length})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTab(val)}
                className={
                  tab === val
                    ? 'rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground cursor-pointer'
                    : 'rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle cursor-pointer'
                }
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {simulateLoading ? (
            <TableSkeleton rows={4} />
          ) : displayed.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Scale}
                title="Hàng đợi thẩm định hiện đang trống"
                description="Tất cả hồ sơ trong nhóm này đã được xử lý xong."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-subtle/60 text-xs text-ink-secondary">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Hồ sơ & Nguồn mẫu</th>
                    <th className="px-4 py-3 font-semibold">Đơn vị / Người tạo</th>
                    <th className="px-4 py-3 text-right font-semibold">Giá trị</th>
                    <th className="px-4 py-3 font-semibold">Cảnh báo ngoại lệ</th>
                    <th className="px-4 py-3 font-semibold">Cập nhật</th>
                    <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {displayed.map((c) => {
                    const pendingExcCount = c.exceptionRequests.filter((e) => e.status === 'pending').length;
                    return (
                      <tr key={c.id} className="hover:bg-subtle/40 transition-colors">
                        <td className="px-5 py-3.5 max-w-md">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-primary tabular-nums">{c.code}</span>
                            <PriorityBadge priority={c.priority} />
                            <StatusBadge status={c.status} size="sm" />
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs font-medium text-ink">{c.title}</p>
                          <p className="mt-0.5 text-[11px] text-ink-muted">
                            {c.sourceType === 'partner_template'
                              ? 'Hợp đồng theo mẫu đối tác (bắt buộc thẩm định)'
                              : c.templateName}
                          </p>
                        </td>
                        <td className="px-4 py-3.5 text-xs">
                          <p className="font-medium text-ink">{c.unitName}</p>
                          <p className="text-ink-secondary">{c.creatorName}</p>
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-right text-xs font-semibold text-ink tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          {pendingExcCount > 0 ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                              <FileWarning className="h-3.5 w-3.5" />
                              {pendingExcCount} ngoại lệ chờ duyệt
                            </span>
                          ) : (
                            <span className="text-xs text-ink-muted">Chuẩn điều khoản</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-secondary tabular-nums">
                          {formatDateTimeVi(c.updatedAt)}
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <Button size="sm" onClick={() => navigate(`/review/${c.id}`)}>
                            Rà soát Split View
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
