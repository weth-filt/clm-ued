import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  FileEdit,
  FilePlus2,
  FileText,
  RotateCcw,
  UserCheck,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { ObligationStatusBadge, PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function CreatorDashboardPage() {
  const { contracts, templates, obligations, currentUser } = useClm();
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
    <div className="space-y-7">
      {/* Clean Creator Welcome Header */}
      <div className="flex flex-col gap-4 rounded-3xl border border-blue-200/70 bg-gradient-to-br from-blue-50/80 via-surface to-surface p-6 sm:flex-row sm:items-center sm:justify-between dark:border-blue-900/60 dark:from-blue-950/30">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-blue-100/80 px-3 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">
            Không gian Cán bộ Khởi tạo • {currentUser.unitName}
          </span>
          <div className="flex items-center gap-2 pt-1">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              Xin chào, {currentUser.fullName}
            </h1>
            <HelpPopover title="Bàn làm việc Người tạo" align="start">
              <p>
                Chọn nhanh một mẫu hợp đồng bên dưới để soạn thảo mới, hoặc tiếp tục hoàn thiện các hồ sơ đang ở trạng
                thái <strong>Nháp</strong>, <strong>Chờ đối tác</strong> và <strong>Cần chỉnh sửa</strong>.
              </p>
            </HelpPopover>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="outline" onClick={() => navigate('/contracts')}>
            <FileText className="h-4 w-4" />
            Hợp đồng đơn vị
          </Button>
          <Button onClick={() => navigate('/contracts/new')}>
            <FilePlus2 className="h-4 w-4" />
            Soạn hợp đồng mới
          </Button>
        </div>
      </div>

      {/* Quick 1-Click Start from 3 Official Templates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-ink">Khởi tạo nhanh từ mẫu chuẩn của Trường</h2>
          <Link to="/contracts/new" className="text-xs font-semibold text-primary hover:underline">
            Hoặc tải hợp đồng theo mẫu đối tác →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {templates.slice(0, 3).map((tpl) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => navigate('/contracts/new')}
              className="group flex flex-col justify-between rounded-2xl border border-line bg-surface p-4 text-left transition-all hover:border-primary/50 hover:shadow-md cursor-pointer"
            >
              <div>
                <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary">
                  {tpl.contractNumberSuffix ? `...${tpl.contractNumberSuffix}` : tpl.code}
                </span>
                <p className="mt-2.5 text-sm font-semibold leading-snug text-ink group-hover:text-primary transition-colors">
                  {tpl.shortName || tpl.name}
                </p>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-secondary">
                  {tpl.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                Bắt đầu soạn thảo
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Clean Summary Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatTile label="Bản nháp đang soạn" value={draftCount} icon={FileEdit} tone="neutral" />
        <StatTile label="Cần chỉnh sửa lại" value={revisionCount} icon={RotateCcw} tone="orange" />
        <StatTile label="Chờ đối tác điền OTP" value={waitingPartnerCount} icon={UserCheck} tone="indigo" />
        <StatTile label="Mốc sắp hạn / quá hạn" value={urgentObligations.length} icon={CalendarClock} tone="red" />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between gap-3">
            <CardTitle>Hồ sơ cần bạn xử lý</CardTitle>
            <Link to="/contracts" className="text-xs font-semibold text-primary hover:underline">
              Xem toàn bộ ({myContracts.length})
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {actionNeeded.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={FileEdit}
                  title="Chưa có hồ sơ tồn đọng"
                  description="Tất cả hợp đồng của đơn vị đều đang đi đúng tiến độ."
                  action={
                    <Button size="sm" onClick={() => navigate('/contracts/new')}>
                      <FilePlus2 className="h-4 w-4" />
                      Soạn hợp đồng mới
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="divide-y divide-line">
                {actionNeeded.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between gap-3 px-6 py-4 transition-colors hover:bg-subtle/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-primary tabular-nums">{c.code}</span>
                        <StatusBadge status={c.status} size="sm" />
                        <PriorityBadge priority={c.priority} />
                      </div>
                      <p className="line-clamp-1 text-sm font-semibold text-ink">{c.title}</p>
                      <p className="text-xs text-ink-secondary">
                        {c.partner.name} • <strong className="text-ink tabular-nums">{formatCurrencyVnd(c.valueVnd)}</strong>
                      </p>
                      {c.status === 'needs_revision' && c.reviewNote && (
                        <p className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-orange-50 px-2.5 py-1 text-xs text-orange-800 dark:bg-orange-950/50 dark:text-orange-300">
                          <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                          <span className="line-clamp-1">{c.reviewNote}</span>
                        </p>
                      )}
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => navigate(`/contracts/${c.id}`)}
                      className="shrink-0 self-start sm:self-center"
                    >
                      <span>Tiếp tục xử lý</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader className="flex-row items-center justify-between gap-2">
            <CardTitle>Mốc nghiệm thu & Thanh toán</CardTitle>
            <Link to="/obligations" className="text-xs font-semibold text-primary hover:underline">
              Tất cả
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {obligations.slice(0, 4).map((o) => (
              <div key={o.id} className="rounded-xl border border-line bg-subtle/25 p-3.5 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-primary tabular-nums">{o.contractCode}</span>
                  <ObligationStatusBadge status={o.status} />
                </div>
                <p className="text-xs font-medium text-ink leading-snug">{o.title}</p>
                <div className="flex items-center justify-between text-[11px] text-ink-secondary tabular-nums">
                  <span>Hạn: {formatDateVi(o.dueDate)}</span>
                  {o.amountVnd ? <span className="font-semibold text-ink">{formatCurrencyVnd(o.amountVnd)}</span> : null}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  tone: 'neutral' | 'orange' | 'indigo' | 'red';
}) {
  const toneCls =
    tone === 'orange'
      ? 'bg-orange-100/80 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300'
      : tone === 'indigo'
        ? 'bg-indigo-100/80 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
        : tone === 'red'
          ? 'bg-red-100/80 text-red-700 dark:bg-red-950/60 dark:text-red-300'
          : 'bg-subtle text-ink-secondary';

  return (
    <Card>
      <CardContent className="flex items-center justify-between gap-3 p-5">
        <div>
          <p className="text-xs font-medium text-ink-secondary">{label}</p>
          <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{value}</p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${toneCls}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </CardContent>
    </Card>
  );
}
