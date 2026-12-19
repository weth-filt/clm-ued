import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  FileEdit,
  FilePlus2,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { ObligationStatusBadge, PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, KpiSkeletonGrid, TableSkeleton } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function CreatorDashboardPage() {
  const { contracts, obligations, currentUser, simulateLoading } = useClm();
  const navigate = useNavigate();

  const myContracts = contracts.filter(
    (c) => c.creatorId === currentUser.id || c.unitId === currentUser.unitId,
  );
  const draftCount = myContracts.filter((c) => c.status === 'draft').length;
  const revisionCount = myContracts.filter((c) => c.status === 'needs_revision').length;
  const waitingPartnerCount = myContracts.filter((c) => c.status === 'waiting_partner').length;
  const urgentObligations = obligations.filter(
    (o) => o.status === 'overdue' || o.status === 'due_soon',
  );

  const actionNeeded = myContracts.filter((c) =>
    ['needs_revision', 'draft', 'waiting_partner', 'approved'].includes(c.status),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Tổng quan cá nhân</h1>
            <HelpPopover title="Hồ sơ cần bạn xử lý" align="start">
              <p>
                Bảng ưu tiên bên dưới tự lọc các hồ sơ thuộc đơn vị bạn đang ở trạng thái <strong>Nháp</strong>,{' '}
                <strong>Chờ đối tác (OTP)</strong>, <strong>Cần chỉnh sửa</strong> (bị Pháp chế trả lại) hoặc{' '}
                <strong>Đã duyệt</strong> (chờ ghi nhận ngày ký kết).
              </p>
            </HelpPopover>
          </div>
          <p className="mt-0.5 text-xs text-ink-secondary">
            {currentUser.fullName} • {currentUser.unitName}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate('/contracts')}>
            Sổ hợp đồng
          </Button>
          <Button size="sm" onClick={() => navigate('/contracts/new')}>
            <FilePlus2 className="h-3.5 w-3.5" />
            Tạo hợp đồng mới
          </Button>
        </div>
      </div>

      {simulateLoading ? (
        <KpiSkeletonGrid />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            label="Đang soạn thảo (Nháp)"
            value={draftCount}
            hint="Chưa gửi thẩm định"
            icon={FileEdit}
            accent="text-slate-700 dark:text-slate-200 bg-subtle"
          />
          <KpiCard
            label="Bị trả lại cần chỉnh sửa"
            value={revisionCount}
            hint="Cần bổ sung theo ý kiến Pháp chế"
            icon={RotateCcw}
            accent="text-orange-700 dark:text-orange-300 bg-orange-100/80 dark:bg-orange-950/60"
          />
          <KpiCard
            label="Đang chờ đối tác (OTP)"
            value={waitingPartnerCount}
            hint="Đã gửi liên kết có thời hạn"
            icon={UserCheck}
            accent="text-indigo-700 dark:text-indigo-300 bg-indigo-100/80 dark:bg-indigo-950/60"
          />
          <KpiCard
            label="Mốc sắp hạn / quá hạn"
            value={urgentObligations.length}
            hint="Nghiệm thu, thanh toán & thanh lý"
            icon={CalendarClock}
            accent="text-red-700 dark:text-red-300 bg-red-100/80 dark:bg-red-950/60"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Priority contracts */}
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between gap-3 pb-3">
            <CardTitle>Hồ sơ cần xử lý ưu tiên</CardTitle>
            <Link to="/contracts" className="text-xs font-medium text-primary hover:underline">
              Xem tất cả ({contracts.length})
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {simulateLoading ? (
              <TableSkeleton rows={4} />
            ) : actionNeeded.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={FileEdit}
                  title="Không có hồ sơ tồn đọng cần xử lý"
                  description="Tất cả hợp đồng của đơn vị đều đang đi đúng tiến độ. Bạn có thể khởi tạo hồ sơ mới từ các mẫu hợp đồng chuẩn đã ẩn danh."
                  action={
                    <Button size="sm" onClick={() => navigate('/contracts/new')}>
                      <FilePlus2 className="h-4 w-4" />
                      Khởi tạo hợp đồng mới
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-line bg-subtle/60 text-xs text-ink-secondary">
                    <tr>
                      <th className="px-5 py-3 font-semibold">Mã & Tên hợp đồng</th>
                      <th className="px-4 py-3 font-semibold">Giá trị</th>
                      <th className="px-4 py-3 font-semibold">Trạng thái</th>
                      <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {actionNeeded.map((c) => (
                      <tr key={c.id} className="hover:bg-subtle/40 transition-colors">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-primary tabular-nums">{c.code}</span>
                            <PriorityBadge priority={c.priority} />
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-xs font-medium text-ink">{c.title}</p>
                          <p className="mt-0.5 text-[11px] text-ink-secondary">{c.partner.name}</p>
                          {c.status === 'needs_revision' && c.reviewNote && (
                            <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-orange-50 px-2 py-0.5 text-[11px] text-orange-800 dark:bg-orange-950/60 dark:text-orange-300">
                              <AlertTriangle className="h-3 w-3 shrink-0" />
                              <span className="line-clamp-1">{c.reviewNote}</span>
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap text-xs font-semibold text-ink tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <StatusBadge status={c.status} size="sm" />
                        </td>
                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <Button size="sm" variant="outline" onClick={() => navigate(`/contracts/${c.id}`)}>
                            Mở hồ sơ
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Upcoming Obligations */}
        <Card className="lg:col-span-4">
          <CardHeader className="flex-row items-center justify-between gap-2 pb-3">
            <CardTitle>Nhắc hạn mốc nghĩa vụ</CardTitle>
            <Link to="/obligations" className="text-xs font-medium text-primary hover:underline">
              Chi tiết
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {obligations.slice(0, 4).map((o) => (
              <div key={o.id} className="rounded-lg border border-line bg-subtle/30 p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-primary tabular-nums">{o.contractCode}</span>
                  <ObligationStatusBadge status={o.status} />
                </div>
                <p className="text-xs font-medium text-ink leading-snug">{o.title}</p>
                <div className="flex items-center justify-between text-[11px] text-ink-secondary tabular-nums">
                  <span>Hạn: {formatDateVi(o.dueDate)}</span>
                  {o.amountVnd ? <span className="font-medium text-ink">{formatCurrencyVnd(o.amountVnd)}</span> : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
  accent,
}: {
  label: string;
  value: number;
  hint: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}) {
  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-ink-secondary">{label}</p>
          <p className="mt-2 text-2xl font-bold text-ink tabular-nums">{value}</p>
          <p className="mt-1 text-[11px] text-ink-muted">{hint}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accent}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
