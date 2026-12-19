import * as React from 'react';
import { BarChart3, Download, FileSpreadsheet, TrendingUp } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import type { ContractStatus } from '@/types/clm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { formatCurrencyVnd } from '@/utils/format';
import { ContractsListPage } from '@/pages/ContractsListPage';

export function ReportsPage() {
  const { contracts, pushToast } = useClm();

  const totalValue = contracts.reduce((sum, c) => sum + c.valueVnd, 0);
  const activeOrSignedValue = contracts
    .filter((c) => ['approved', 'signed', 'in_progress', 'liquidated'].includes(c.status))
    .reduce((sum, c) => sum + c.valueVnd, 0);

  const byCategory = React.useMemo(() => {
    const map = new Map<string, { count: number; value: number }>();
    contracts.forEach((c) => {
      const cur = map.get(c.category) ?? { count: 0, value: 0 };
      map.set(c.category, { count: cur.count + 1, value: cur.value + c.valueVnd });
    });
    return Array.from(map.entries()).sort((a, b) => b[1].value - a[1].value);
  }, [contracts]);

  const byStatus = React.useMemo(() => {
    const counts = new Map<ContractStatus, number>();
    contracts.forEach((c) => counts.set(c.status, (counts.get(c.status) ?? 0) + 1));
    return Array.from(counts.entries());
  }, [contracts]);

  const handleExportSummary = () => {
    const rows = [
      ['Loại hợp đồng', 'Số lượng hồ sơ', 'Tổng giá trị (VNĐ)'],
      ...byCategory.map(([cat, info]) => [`"${cat}"`, info.count, info.value]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bao_Cao_Tong_Hop_CLM_UED_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: 'Đã xuất Báo cáo tổng hợp (CSV)',
      variant: 'success',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Báo cáo tổng hợp & Sổ đăng ký
          </h1>
          <HelpPopover title="Cách tính chỉ số báo cáo" align="start">
            <p>
              <strong>Tổng quy mô giá trị đăng ký:</strong> Tổng giá trị VNĐ của toàn bộ hồ sơ hợp đồng đã khởi tạo trên
              hệ thống (gồm cả đang thẩm định và chờ duyệt).
            </p>
            <p>
              <strong>Giá trị đã duyệt / thực hiện:</strong> Chỉ tính các hợp đồng đã được Ban Giám hiệu phê duyệt, đã
              ký, đang thực hiện hoặc đã thanh lý.
            </p>
          </HelpPopover>
        </div>
        <Button size="sm" onClick={handleExportSummary}>
          <Download className="h-3.5 w-3.5" />
          Xuất tổng hợp (CSV)
        </Button>
      </div>

      {/* Executive KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Tổng số hồ sơ</p>
              <p className="mt-1 text-2xl font-bold text-ink tabular-nums">{contracts.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Tổng quy mô giá trị đăng ký</p>
              <p className="mt-1 text-2xl font-bold text-primary tabular-nums">{formatCurrencyVnd(totalValue)}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-subtle text-primary">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-ink-secondary">Giá trị đã duyệt / ký / hoàn tất</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                {formatCurrencyVnd(activeOrSignedValue)}
              </p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <BarChart3 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="pb-3">
            <CardTitle>Phân bổ giá trị theo nhóm hợp đồng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {byCategory.map(([cat, info]) => {
              const pct = totalValue > 0 ? Math.round((info.value / totalValue) * 100) : 0;
              return (
                <div key={cat} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-ink">
                      {cat} <span className="text-ink-muted">({info.count})</span>
                    </span>
                    <span className="font-semibold text-ink tabular-nums">
                      {formatCurrencyVnd(info.value)} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${Math.max(pct, 4)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="pb-3">
            <CardTitle>Trạng thái vòng đời hồ sơ</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {byStatus.map(([st, count]) => {
              const pct = contracts.length > 0 ? Math.round((count / contracts.length) * 100) : 0;
              return (
                <div
                  key={st}
                  className="flex items-center justify-between rounded-lg border border-line px-3 py-2 text-xs"
                >
                  <StatusBadge status={st} size="sm" />
                  <span className="font-semibold text-ink tabular-nums">
                    {count} hồ sơ <span className="font-normal text-ink-muted">({pct}%)</span>
                  </span>
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Embedded full searchable registry */}
      <div className="border-t border-line pt-5">
        <ContractsListPage embedded />
      </div>
    </div>
  );
}
