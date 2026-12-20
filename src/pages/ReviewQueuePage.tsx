import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, ArrowRight, CheckCircle2, FileWarning, Scale } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateTimeVi } from '@/utils/format';

export function ReviewQueuePage() {
  const { contracts, currentUser } = useClm();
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
    <div className="space-y-7">
      {/* Dedicated Legal & Finance Reviewer Header */}
      <div className="rounded-3xl border border-violet-200/70 bg-gradient-to-br from-violet-50/80 via-surface to-surface p-6 dark:border-violet-900/60 dark:from-violet-950/30">
        <span className="inline-block rounded-full bg-violet-100/80 px-3 py-0.5 text-xs font-semibold text-violet-800 dark:bg-violet-950 dark:text-violet-200">
          Bàn Thẩm định Pháp chế & Tài chính • {currentUser.unitName}
        </span>
        <div className="mt-1.5 flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Hồ sơ chờ thẩm định chuyên môn
          </h1>
          <HelpPopover title="Quy trình thẩm định Pháp chế & KH-TC" align="start">
            <p>
              Kiểm tra căn cứ pháp lý, nguồn kinh phí và xử lý các <strong>Đề nghị ngoại lệ</strong> (nếu đối tác xin
              điều chỉnh điều khoản chuẩn) trước khi chuyển trình Ban Giám hiệu phê duyệt.
            </p>
          </HelpPopover>
        </div>
      </div>

      {/* 3 Clean Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Chờ thẩm định</p>
              <p className="mt-1.5 text-2xl font-bold text-primary tabular-nums">{pendingReview.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-subtle text-primary">
              <Scale className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Có đề nghị sửa điều khoản</p>
              <p className="mt-1.5 text-2xl font-bold text-amber-700 dark:text-amber-400 tabular-nums">
                {withExceptions.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between p-5">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Đã thẩm định & chuyển trình</p>
              <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                {reviewedHistory.length}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Spacious Review List */}
      <Card>
        <CardHeader className="flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Danh sách hồ sơ</CardTitle>
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                ['pending', `Cần thẩm định (${pendingReview.length})`],
                ['exceptions', `Đề nghị ngoại lệ (${withExceptions.length})`],
                ['all_reviewed', `Đã xử lý (${reviewedHistory.length})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setTab(val)}
                className={
                  tab === val
                    ? 'rounded-full bg-primary px-3.5 py-1.5 text-xs font-semibold text-primary-foreground cursor-pointer'
                    : 'rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-subtle cursor-pointer'
                }
              >
                {label}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {displayed.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Scale}
                title="Không có hồ sơ chờ xử lý"
                description="Tất cả hồ sơ trong mục này đã được thẩm định hoàn tất."
              />
            </div>
          ) : (
            <div className="divide-y divide-line">
              {displayed.map((c) => {
                const pendingExcCount = c.exceptionRequests.filter((e) => e.status === 'pending').length;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 px-6 py-5 transition-colors hover:bg-subtle/35 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-1.5 max-w-2xl">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-primary tabular-nums">{c.code}</span>
                        <StatusBadge status={c.status} size="sm" />
                        <PriorityBadge priority={c.priority} />
                        {pendingExcCount > 0 && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                            <FileWarning className="h-3 w-3" />
                            {pendingExcCount} ngoại lệ cần xét
                          </span>
                        )}
                      </div>
                      <h3 className="text-sm font-semibold text-ink">{c.title}</h3>
                      <p className="text-xs text-ink-secondary">
                        {c.unitName} ({c.creatorName}) • Cập nhật {formatDateTimeVi(c.updatedAt)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 lg:justify-end">
                      <div className="lg:text-right">
                        <p className="text-[11px] text-ink-muted">Giá trị hợp đồng</p>
                        <p className="text-base font-bold text-ink tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => navigate(`/review/${c.id}`)}>
                        <span>Thẩm định hồ sơ</span>
                        <ArrowRight className="h-3.5 w-3.5" />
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
