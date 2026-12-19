import { useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck, ShieldOff } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, KpiSkeletonGrid, TableSkeleton } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function ApprovalQueuePage() {
  const { contracts, currentUser, simulateLoading } = useClm();
  const navigate = useNavigate();

  const pendingApprovals = contracts.filter((c) => c.status === 'pending_approval');
  const approvedList = contracts.filter((c) =>
    ['approved', 'signed', 'in_progress', 'liquidated'].includes(c.status),
  );
  const totalPendingValue = pendingApprovals.reduce((sum, c) => sum + c.valueVnd, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Hàng đợi chờ phê duyệt</h1>
        <HelpPopover title="Quy tắc phê duyệt & Kiểm soát nội bộ" align="start">
          <p>
            • <strong>Phân cấp ma trận:</strong> Hồ sơ tự định tuyến đến Hiệu trưởng hoặc Phó Hiệu trưởng theo loại hợp
            đồng và giá trị VNĐ.
          </p>
          <p>
            • <strong>Chặn tự duyệt:</strong> Nếu người tạo trùng với người duyệt hiện tại, hệ thống tự động khóa nút
            Phê duyệt để tránh xung đột lợi ích.
          </p>
          <p>
            • <strong>Khi vắng mặt:</strong> Hiệu trưởng vắng → Phó Hiệu trưởng ký thay; cả hai cùng vắng → hồ sơ giữ
            nguyên trạng thái Chờ phê duyệt.
          </p>
        </HelpPopover>
      </div>

      {simulateLoading ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="border-amber-200 dark:border-amber-900">
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-amber-800 dark:text-amber-300">Hồ sơ đang chờ quyết định</p>
                <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{pendingApprovals.length}</p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <p className="text-xs font-medium text-ink-secondary">Tổng giá trị hồ sơ chờ duyệt</p>
              <p className="mt-1.5 text-2xl font-bold text-primary tabular-nums">
                {formatCurrencyVnd(totalPendingValue)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-ink-secondary">Đã duyệt / Đang hiệu lực</p>
                <p className="mt-1.5 text-2xl font-bold text-emerald-700 dark:text-emerald-400 tabular-nums">
                  {approvedList.length}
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
        <CardHeader className="pb-3">
          <CardTitle>Danh sách trình phê duyệt</CardTitle>
        </CardHeader>
        <CardContent>
          {simulateLoading ? (
            <TableSkeleton rows={3} />
          ) : pendingApprovals.length === 0 ? (
            <EmptyState
              icon={ShieldCheck}
              title="Không có hồ sơ đang chờ phê duyệt"
              description="Tất cả các tờ trình hợp đồng đã được Ban Giám hiệu / Trưởng đơn vị xử lý hoàn tất."
            />
          ) : (
            <div className="space-y-4">
              {pendingApprovals.map((c) => {
                const isSelfCreated = c.creatorId === currentUser.id;
                return (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-4 shadow-xs transition-colors hover:border-primary/40 lg:flex-row lg:items-center"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-primary tabular-nums">{c.code}</span>
                        <StatusBadge status={c.status} size="sm" />
                        <PriorityBadge priority={c.priority} />
                        <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary">
                          {c.category}
                        </span>
                        {c.sourceType === 'partner_template' && (
                          <span className="rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                            Mẫu đối tác
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm font-semibold text-ink">{c.title}</h3>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-secondary">
                        <span>Đơn vị: <strong className="text-ink">{c.unitName}</strong></span>
                        <span>Đối tác: <strong className="text-ink">{c.partner.name}</strong></span>
                        <span className="tabular-nums">
                          Hiệu lực: {formatDateVi(c.startDate)} → {formatDateVi(c.endDate)}
                        </span>
                      </div>

                      {isSelfCreated && (
                        <div className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-800 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300">
                          <ShieldOff className="h-3.5 w-3.5 shrink-0" />
                          Cảnh báo kiểm soát nội bộ: Bạn là Người tạo hồ sơ này — hệ thống khóa quyền tự phê duyệt.
                        </div>
                      )}
                    </div>

                    <div className="flex flex-col items-start gap-2 border-t border-line pt-3 lg:items-end lg:border-t-0 lg:pt-0">
                      <div className="lg:text-right">
                        <p className="text-[11px] text-ink-muted">Giá trị hợp đồng</p>
                        <p className="text-lg font-bold text-primary tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </p>
                        <p className="text-[11px] text-ink-secondary">{c.approvalLevelLabel}</p>
                      </div>
                      <Button onClick={() => navigate(`/approvals/${c.id}`)}>
                        {isSelfCreated ? (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            Xem hồ sơ (Bị khóa tự duyệt)
                          </>
                        ) : (
                          <>
                            Xem tóm tắt & Quyết định
                            <ArrowRight className="h-3.5 w-3.5" />
                          </>
                        )}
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
