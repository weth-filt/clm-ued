import * as React from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Download, Lock, Search } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input, SelectInput } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { EmptyState } from '@/components/ui/States';
import { formatDateTimeVi } from '@/utils/format';

export function AdminAuditLogPage() {
  const { auditLogs, pushToast } = useClm();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = React.useState(searchParams.get('q') ?? '');
  const [typeFilter, setTypeFilter] = React.useState('all');

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (typeFilter !== 'all' && log.targetType !== typeFilter) return false;
      if (
        q &&
        !log.actorName.toLowerCase().includes(q) &&
        !log.action.toLowerCase().includes(q) &&
        !log.targetCode.toLowerCase().includes(q) &&
        !log.detail.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [auditLogs, query, typeFilter]);

  const handleExportAudit = () => {
    const rows = [
      ['Thời điểm', 'Người thực hiện', 'Vai trò', 'Hành động', 'Đối tượng', 'Mã', 'Phiên bản', 'IP', 'Mã băm SHA-256'],
      ...filtered.map((l) => [
        formatDateTimeVi(l.timestamp),
        `"${l.actorName}"`,
        `"${l.actorRole}"`,
        `"${l.action}"`,
        `"${l.targetType}"`,
        l.targetCode,
        l.version,
        l.ipAddress,
        l.immutableHash,
      ]),
    ];
    const csv = '\uFEFF' + rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Audit_Log_CLM_UED_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: 'Đã xuất Nhật ký hệ thống (Audit Log CSV)', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Nhật ký hệ thống (Audit Log)</h1>
          <HelpPopover title="Tính bất biến của Audit Log" align="start">
            <p>
              Mọi thao tác khởi tạo, chỉnh sửa, gửi OTP, xử lý ngoại lệ, ký duyệt ủy quyền và đồng bộ HEMIS đều được ghi
              chỉ-đọc kèm mã băm <strong>SHA-256</strong>. Không một vai trò nào (kể cả Admin) có thể xóa hoặc sửa lịch
              sử.
            </p>
          </HelpPopover>
        </div>
        <Button size="sm" variant="outline" onClick={handleExportAudit}>
          <Download className="h-3.5 w-3.5" />
          Xuất Audit (CSV)
        </Button>
      </div>

      <Card>
        <CardHeader className="flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-emerald-600" />
            Sổ nhật ký ({filtered.length} bản ghi)
          </CardTitle>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm người thực hiện, mã HĐ..."
                className="pl-8 sm:w-60"
              />
            </div>
            <SelectInput
              aria-label="Lọc theo phân loại đối tượng"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="sm:w-44"
            >
              <option value="all">Tất cả đối tượng</option>
              <option value="Hợp đồng">Hợp đồng</option>
              <option value="Cổng đối tác">Cổng đối tác</option>
              <option value="Mẫu hợp đồng">Mẫu hợp đồng</option>
              <option value="Tài khoản">Tài khoản</option>
              <option value="Ma trận duyệt">Ma trận duyệt</option>
            </SelectInput>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={Activity}
                title="Không có bản ghi nhật ký phù hợp"
                description="Thử thay đổi từ khóa tìm kiếm hoặc chọn lại loại đối tượng."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-subtle/60 text-ink-secondary">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Thời điểm</th>
                    <th className="px-4 py-3 font-semibold">Người thực hiện</th>
                    <th className="px-4 py-3 font-semibold">Hành động & Chi tiết</th>
                    <th className="px-4 py-3 font-semibold">Đối tượng / Mã</th>
                    <th className="px-4 py-3 font-semibold">Địa chỉ IP</th>
                    <th className="px-5 py-3 font-semibold">Toàn vẹn (Hash)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((log) => (
                    <tr key={log.id} className="hover:bg-subtle/40 transition-colors">
                      <td className="px-5 py-3 whitespace-nowrap text-ink-secondary tabular-nums">
                        {formatDateTimeVi(log.timestamp)}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">{log.actorName}</p>
                        <p className="text-[11px] text-ink-muted">{log.actorRole}</p>
                      </td>
                      <td className="px-4 py-3 max-w-md">
                        <p className="font-semibold text-primary">{log.action}</p>
                        <p className="mt-0.5 text-ink-secondary leading-relaxed">{log.detail}</p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="rounded bg-subtle px-1.5 py-0.5 font-mono font-semibold text-ink tabular-nums">
                          {log.targetCode}
                        </span>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {log.targetType} ({log.version})
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-[11px] text-ink-secondary tabular-nums">
                        {log.ipAddress}
                      </td>
                      <td className="px-5 py-3 whitespace-nowrap font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                        {log.immutableHash}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
