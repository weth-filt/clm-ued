import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Download,
  Eye,
  FilePlus2,
  FileText,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { STATUS_META } from '@/mock/data';
import type { ContractStatus } from '@/types/clm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input, SelectInput } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, TableSkeleton } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function ContractsListPage({ embedded = false }: { embedded?: boolean }) {
  const { contracts, departments, currentRole, simulateLoading, pushToast } = useClm();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [unitFilter, setUnitFilter] = React.useState<string>('all');
  const [categoryFilter, setCategoryFilter] = React.useState<string>('all');
  const [minValue, setMinValue] = React.useState<string>('');
  const [maxValue, setMaxValue] = React.useState<string>('');
  const [dateFrom, setDateFrom] = React.useState<string>('');
  const [showAdvanced, setShowAdvanced] = React.useState<boolean>(false);

  const hasAdvancedValues = Boolean(minValue || maxValue || dateFrom);

  const categories = React.useMemo(
    () => Array.from(new Set(contracts.map((c) => c.category))),
    [contracts],
  );

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return contracts.filter((c) => {
      if (
        q &&
        !c.code.toLowerCase().includes(q) &&
        !c.title.toLowerCase().includes(q) &&
        !c.partner.name.toLowerCase().includes(q) &&
        !c.unitName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'all' && c.status !== statusFilter) return false;
      if (unitFilter !== 'all' && c.unitId !== unitFilter) return false;
      if (categoryFilter !== 'all' && c.category !== categoryFilter) return false;
      if (minValue && c.valueVnd < Number(minValue)) return false;
      if (maxValue && c.valueVnd > Number(maxValue)) return false;
      if (dateFrom && c.startDate < dateFrom) return false;
      return true;
    });
  }, [contracts, query, statusFilter, unitFilter, categoryFilter, minValue, maxValue, dateFrom]);

  const resetFilters = () => {
    setQuery('');
    setStatusFilter('all');
    setUnitFilter('all');
    setCategoryFilter('all');
    setMinValue('');
    setMaxValue('');
    setDateFrom('');
  };

  const handleExportCsv = () => {
    const headers = [
      'Mã hợp đồng',
      'Tên hợp đồng',
      'Phân loại',
      'Đơn vị chủ trì',
      'Đối tác',
      'Giá trị (VNĐ)',
      'Hiệu lực từ',
      'Đến ngày',
      'Trạng thái',
      'Phiên bản',
    ];
    const rows = filtered.map((c) => [
      c.code,
      `"${c.title.replace(/"/g, '""')}"`,
      `"${c.category}"`,
      `"${c.unitName}"`,
      `"${c.partner.name.replace(/"/g, '""')}"`,
      c.valueVnd,
      formatDateVi(c.startDate),
      formatDateVi(c.endDate),
      `"${STATUS_META[c.status].label}"`,
      c.version,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `So_Dang_Ky_Hop_Dong_UED_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    pushToast({
      title: 'Đã xuất Sổ đăng ký hợp đồng (CSV)',
      description: `Xuất ${filtered.length} hồ sơ theo bộ lọc hiện tại.`,
      variant: 'success',
    });
  };

  const totalFilteredValue = filtered.reduce((acc, c) => acc + c.valueVnd, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {embedded ? (
            <h2 className="text-lg font-bold tracking-tight text-ink">Tra cứu sổ đăng ký chi tiết</h2>
          ) : (
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Sổ đăng ký hợp đồng</h1>
          )}
          <HelpPopover title="Tra cứu & Xuất sổ đăng ký" align="start">
            <p>
              Tìm nhanh theo mã hồ sơ, tiêu đề, đơn vị hoặc tên Bên B. Nhấn <strong>Lọc nâng cao</strong> khi cần giới
              hạn khoảng giá trị VNĐ hoặc ngày bắt đầu hiệu lực.
            </p>
            <p>
              Nút <strong>Xuất CSV</strong> sẽ tải về danh sách khớp đúng với bộ lọc bạn đang chọn (mở trực tiếp bằng
              Excel có hỗ trợ tiếng Việt UTF-8).
            </p>
          </HelpPopover>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExportCsv}>
            <Download className="h-3.5 w-3.5" />
            Xuất CSV
          </Button>
          {currentRole === 'creator' && !embedded && (
            <Button size="sm" onClick={() => navigate('/contracts/new')}>
              <FilePlus2 className="h-3.5 w-3.5" />
              Tạo hợp đồng
            </Button>
          )}
        </div>
      </div>

      {/* Compact Filter Bar */}
      <Card>
        <CardContent className="space-y-3 p-3.5">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm mã HĐ, tiêu đề, đối tác..."
                className="pl-8"
              />
            </div>

            <SelectInput
              aria-label="Lọc theo trạng thái"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">Tất cả trạng thái ({contracts.length})</option>
              {(Object.keys(STATUS_META) as ContractStatus[]).map((st) => (
                <option key={st} value={st}>
                  {STATUS_META[st].label}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              aria-label="Lọc theo đơn vị chủ trì"
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}
            >
              <option value="all">Tất cả đơn vị</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </SelectInput>

            <SelectInput
              aria-label="Lọc theo loại hợp đồng"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <option value="all">Tất cả nhóm hợp đồng</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </SelectInput>
          </div>

          {(showAdvanced || hasAdvancedValues) && (
            <div className="grid grid-cols-1 gap-2.5 border-t border-line pt-2.5 sm:grid-cols-3">
              <Input
                type="date"
                aria-label="Từ ngày hiệu lực"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
              <Input
                type="number"
                min={0}
                placeholder="Giá trị tối thiểu (VNĐ)"
                value={minValue}
                onChange={(e) => setMinValue(e.target.value)}
                className="tabular-nums"
              />
              <Input
                type="number"
                min={0}
                placeholder="Giá trị tối đa (VNĐ)"
                value={maxValue}
                onChange={(e) => setMaxValue(e.target.value)}
                className="tabular-nums"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-2 text-xs text-ink-secondary">
            <div className="flex flex-wrap items-center gap-3">
              <span>
                <strong className="text-ink tabular-nums">{filtered.length}</strong> /{' '}
                <span className="tabular-nums">{contracts.length}</span> hồ sơ
              </span>
              <span className="tabular-nums">
                Tổng: <strong className="text-primary">{formatCurrencyVnd(totalFilteredValue)}</strong>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-primary cursor-pointer"
              >
                <SlidersHorizontal className="h-3 w-3" />
                {showAdvanced || hasAdvancedValues ? 'Ẩn lọc nâng cao' : 'Lọc nâng cao'}
              </button>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 font-medium text-ink-secondary hover:text-primary cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" />
                Đặt lại
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {simulateLoading ? (
            <TableSkeleton rows={6} />
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title="Không có hồ sơ khớp bộ lọc"
                description="Hãy đổi từ khóa hoặc đặt lại bộ lọc để xem toàn bộ danh sách."
                action={
                  <Button variant="outline" size="sm" onClick={resetFilters}>
                    <RotateCcw className="h-3.5 w-3.5" />
                    Xóa bộ lọc
                  </Button>
                }
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-subtle/60 text-xs text-ink-secondary">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Mã hồ sơ & Tiêu đề</th>
                    <th className="px-4 py-3 font-semibold">Đơn vị / Đối tác</th>
                    <th className="px-4 py-3 font-semibold">Thời hạn</th>
                    <th className="px-4 py-3 text-right font-semibold">Giá trị</th>
                    <th className="px-4 py-3 font-semibold">Trạng thái</th>
                    <th className="px-4 py-3 text-right font-semibold">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((c) => {
                    const detailPath =
                      currentRole === 'reviewer' && c.status === 'pending_review'
                        ? `/review/${c.id}`
                        : currentRole === 'approver' && c.status === 'pending_approval'
                          ? `/approvals/${c.id}`
                          : `/contracts/${c.id}`;
                    return (
                      <tr key={c.id} className="transition-colors hover:bg-subtle/40">
                        <td className="max-w-md px-4 py-3">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-semibold text-primary tabular-nums">{c.code}</span>
                            <span className="rounded bg-subtle px-1.5 py-0.5 text-[11px] font-medium text-ink-secondary tabular-nums">
                              {c.version}
                            </span>
                            <PriorityBadge priority={c.priority} />
                            {c.sourceType === 'partner_template' && (
                              <span className="rounded border border-amber-300 bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                Mẫu đối tác
                              </span>
                            )}
                          </div>
                          <p className="mt-1 line-clamp-1 text-xs font-medium text-ink">{c.title}</p>
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <p className="font-medium text-ink">{c.unitName}</p>
                          <p className="mt-0.5 line-clamp-1 text-ink-secondary">{c.partner.name}</p>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-xs text-ink-secondary tabular-nums">
                          {formatDateVi(c.startDate)} → {formatDateVi(c.endDate)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap text-xs font-semibold text-ink tabular-nums">
                          {formatCurrencyVnd(c.valueVnd)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={c.status} size="sm" />
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <Button size="sm" variant="outline" onClick={() => navigate(detailPath)}>
                            <Eye className="h-3.5 w-3.5" />
                            {currentRole === 'reviewer' && c.status === 'pending_review' ? 'Thẩm định' : 'Chi tiết'}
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
