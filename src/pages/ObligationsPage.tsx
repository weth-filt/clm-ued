import * as React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  FileCheck,
  Plus,
  X,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import type { ObligationStatus, ObligationType } from '@/types/clm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField, Input, SelectInput, Textarea } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { ObligationStatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState, TableSkeleton } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

const TYPE_LABELS: Record<ObligationType, string> = {
  acceptance: 'Mốc nghiệm thu',
  payment_record: 'Ghi nhận mốc thanh toán',
  liquidation: 'Mốc thanh lý',
};

export function ObligationsPage() {
  const { obligations, contracts, currentRole, simulateLoading, updateObligation, addObligation } = useClm();

  const [statusFilter, setStatusFilter] = React.useState<'all' | ObligationStatus>('all');
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [refDocNo, setRefDocNo] = React.useState('');
  const [refNote, setRefNote] = React.useState('');

  const [addOpen, setAddOpen] = React.useState(false);
  const [newContractId, setNewContractId] = React.useState(contracts[0]?.id ?? '');
  const [newType, setNewType] = React.useState<ObligationType>('acceptance');
  const [newTitle, setNewTitle] = React.useState('');
  const [newDueDate, setNewDueDate] = React.useState('2026-12-30');
  const [newAmount, setNewAmount] = React.useState<number>(50000000);

  const overdueList = obligations.filter((o) => o.status === 'overdue');
  const dueSoonList = obligations.filter((o) => o.status === 'due_soon');
  const completedList = obligations.filter((o) => o.status === 'completed');

  const filtered = obligations.filter((o) => (statusFilter === 'all' ? true : o.status === statusFilter));
  const editingItem = obligations.find((o) => o.id === editingId);

  const openCompleteModal = (id: string) => {
    const item = obligations.find((o) => o.id === id);
    setEditingId(id);
    setRefDocNo(item?.referenceDocNo ?? '');
    setRefNote(item?.note ?? '');
  };

  const handleConfirmComplete = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;
    updateObligation(editingId, {
      status: 'completed',
      referenceDocNo: refDocNo.trim(),
      note: refNote.trim(),
      completedAt: new Date().toISOString().slice(0, 10),
    });
    setEditingId(null);
  };

  const handleCreateObligation = (e: React.FormEvent) => {
    e.preventDefault();
    const ctr = contracts.find((c) => c.id === newContractId);
    if (!ctr || !newTitle.trim()) return;
    addObligation({
      id: `obl-${Date.now()}`,
      contractId: ctr.id,
      contractCode: ctr.code,
      contractTitle: ctr.title,
      unitName: ctr.unitName,
      type: newType,
      title: newTitle.trim(),
      dueDate: newDueDate,
      amountVnd: newAmount > 0 ? newAmount : undefined,
      status: 'upcoming',
    });
    setNewTitle('');
    setAddOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Theo dõi mốc nghĩa vụ & Nhắc hạn
          </h1>
          <HelpPopover title="Nguyên tắc nghiệp vụ tài chính" align="start">
            <p>
              Phân hệ này dùng để theo dõi hạn <strong>nghiệm thu</strong>, <strong>thanh lý</strong> và ghi nhận{' '}
              <strong>số chứng từ tham chiếu</strong> từ Phòng Kế hoạch – Tài chính (UNC / Hóa đơn điện tử / Bảng tổng
              hợp B07.QT.TC-01).
            </p>
            <p>Hệ thống CLM chỉ đối soát hồ sơ và nhắc hạn, không thực hiện lệnh chuyển tiền trực tiếp.</p>
          </HelpPopover>
        </div>
        {currentRole === 'creator' && (
          <Button size="sm" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5" />
            Thêm mốc mới
          </Button>
        )}
      </div>

      {/* Alert Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-red-200 dark:border-red-900/70">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-red-700 dark:text-red-400">Quá hạn cần xử lý ngay</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{overdueList.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300">
              <AlertCircle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-amber-200 dark:border-amber-900/70">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-amber-800 dark:text-amber-300">Sắp đến hạn (trong 7 ngày)</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{dueSoonList.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-emerald-200 dark:border-emerald-900/70">
          <CardContent className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">Đã ghi nhận hoàn tất</p>
              <p className="mt-1.5 text-2xl font-bold text-ink tabular-nums">{completedList.length}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter pills & Table */}
      <Card>
        <CardHeader className="flex-col gap-3 pb-3 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>Lịch nghiệm thu, chứng từ thanh toán & thanh lý</CardTitle>
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['all', 'Tất cả'],
                ['overdue', 'Quá hạn'],
                ['due_soon', 'Sắp đến hạn'],
                ['upcoming', 'Sắp tới'],
                ['completed', 'Đã hoàn tất'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setStatusFilter(val)}
                className={
                  statusFilter === val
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
            <TableSkeleton rows={5} />
          ) : filtered.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={CalendarClock}
                title="Không có mốc nghĩa vụ ở trạng thái này"
                description="Chọn 'Tất cả' để xem đầy đủ lịch nghiệm thu và thanh lý hợp đồng."
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line bg-subtle/60 text-xs text-ink-secondary">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Hợp đồng & Nội dung mốc</th>
                    <th className="px-4 py-3 font-semibold">Loại mốc</th>
                    <th className="px-4 py-3 font-semibold">Hạn xử lý</th>
                    <th className="px-4 py-3 text-right font-semibold">Giá trị liên quan</th>
                    <th className="px-4 py-3 font-semibold">Chứng từ tham chiếu</th>
                    <th className="px-4 py-3 font-semibold">Tình trạng</th>
                    <th className="px-5 py-3 text-right font-semibold">Cập nhật</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filtered.map((o) => (
                    <tr key={o.id} className="hover:bg-subtle/40 transition-colors">
                      <td className="px-5 py-3.5 max-w-sm">
                        <p className="text-xs font-semibold text-primary tabular-nums">{o.contractCode}</p>
                        <p className="mt-0.5 text-xs font-medium text-ink">{o.title}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">{o.unitName}</p>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs text-ink-secondary">
                        {TYPE_LABELS[o.type]}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-ink tabular-nums">
                        {formatDateVi(o.dueDate)}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-right text-xs font-semibold text-ink tabular-nums">
                        {o.amountVnd ? formatCurrencyVnd(o.amountVnd) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-ink-secondary tabular-nums">
                        {o.referenceDocNo ? (
                          <span className="font-medium text-ink">{o.referenceDocNo}</span>
                        ) : (
                          <span className="text-ink-muted">Chưa ghi nhận</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <ObligationStatusBadge status={o.status} />
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        {o.status !== 'completed' && currentRole === 'creator' ? (
                          <Button size="sm" variant="outline" onClick={() => openCompleteModal(o.id)}>
                            <FileCheck className="h-3.5 w-3.5" />
                            Ghi nhận hoàn tất
                          </Button>
                        ) : (
                          <span className="text-xs text-ink-muted tabular-nums">
                            {o.completedAt ? `Xong ${formatDateVi(o.completedAt)}` : 'Theo dõi'}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Complete Milestone Modal */}
      <Dialog.Root open={Boolean(editingId)} onOpenChange={(o) => !o && setEditingId(null)}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-base font-semibold text-ink">
                Ghi nhận hoàn tất mốc & Chứng từ tham chiếu
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="rounded p-1 text-ink-muted hover:bg-subtle cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            {editingItem && (
              <p className="mt-1 text-xs text-ink-secondary">
                {editingItem.contractCode} — {editingItem.title}
              </p>
            )}
            <form onSubmit={handleConfirmComplete} className="mt-4 space-y-4">
              <FormField
                label="Số chứng từ / Biên bản tham chiếu"
                htmlFor="ref-doc"
                required
                hint="VD: BBNT-2026-015 hoặc UNC-KHTC-2026-0912 / HĐĐT 000241"
              >
                <Input
                  id="ref-doc"
                  required
                  value={refDocNo}
                  onChange={(e) => setRefDocNo(e.target.value)}
                  placeholder="Nhập mã biên bản / số chứng từ..."
                />
              </FormField>
              <FormField label="Ghi chú đối soát" htmlFor="ref-note">
                <Textarea
                  id="ref-note"
                  value={refNote}
                  onChange={(e) => setRefNote(e.target.value)}
                  rows={2}
                />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <Dialog.Close asChild>
                  <Button variant="outline">Hủy</Button>
                </Dialog.Close>
                <Button type="submit" variant="success">
                  Xác nhận hoàn tất mốc
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Add Milestone Modal */}
      <Dialog.Root open={addOpen} onOpenChange={setAddOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-base font-semibold text-ink">Thêm mốc theo dõi nghĩa vụ</Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="rounded p-1 text-ink-muted hover:bg-subtle cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <form onSubmit={handleCreateObligation} className="mt-4 space-y-3.5">
              <FormField label="Thuộc hợp đồng" htmlFor="new-obl-ctr" required>
                <SelectInput
                  id="new-obl-ctr"
                  value={newContractId}
                  onChange={(e) => setNewContractId(e.target.value)}
                >
                  {contracts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} — {c.title.slice(0, 48)}
                    </option>
                  ))}
                </SelectInput>
              </FormField>
              <FormField label="Loại mốc" htmlFor="new-obl-type" required>
                <SelectInput
                  id="new-obl-type"
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as ObligationType)}
                >
                  <option value="acceptance">Mốc nghiệm thu</option>
                  <option value="payment_record">Ghi nhận mốc thanh toán (chứng từ tham chiếu)</option>
                  <option value="liquidation">Mốc thanh lý hợp đồng</option>
                </SelectInput>
              </FormField>
              <FormField label="Nội dung mốc cần thực hiện" htmlFor="new-obl-title" required>
                <Input
                  id="new-obl-title"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="VD: Nghiệm thu bàn giao thiết bị phòng thực hành AI"
                />
              </FormField>
              <div className="grid grid-cols-2 gap-3">
                <FormField label="Hạn hoàn thành" htmlFor="new-obl-date" required>
                  <Input
                    id="new-obl-date"
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                  />
                </FormField>
                <FormField label="Giá trị liên quan (VNĐ)" htmlFor="new-obl-amt">
                  <Input
                    id="new-obl-amt"
                    type="number"
                    min={0}
                    value={newAmount}
                    onChange={(e) => setNewAmount(Number(e.target.value))}
                    className="tabular-nums"
                  />
                </FormField>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Dialog.Close asChild>
                  <Button variant="outline">Hủy</Button>
                </Dialog.Close>
                <Button type="submit">Thêm mốc</Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
