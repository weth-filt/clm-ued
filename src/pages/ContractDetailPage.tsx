import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Database,
  FileSignature,
  History,
  KeyRound,
  Lock,
  PlayCircle,
  Save,
  Send,
  X,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ContractA4Preview } from '@/components/clm/ContractA4Preview';
import { WorkflowStepper } from '@/components/clm/WorkflowStepper';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { FormField, Input } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatDateTimeVi, numberToVietnameseWords } from '@/utils/format';
import {
  validateBankAccount,
  validateDateRange,
  validateTaxId,
  validateValueMatch,
} from '@/utils/validation';

export function ContractDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    contracts,
    currentRole,
    can,
    updateContract,
    transitionContractStatus,
    sendPartnerInvite,
    switchRole,
    pushToast,
    syncContractHemis,
    hemisSyncLogs,
  } = useClm();
  const [syncingMode, setSyncingMode] = React.useState<null | 'db3' | 'db16'>(null);

  const contract = contracts.find((c) => c.id === id);

  const [formTitle, setFormTitle] = React.useState(contract?.title ?? '');
  const [startDate, setStartDate] = React.useState(contract?.startDate ?? '');
  const [endDate, setEndDate] = React.useState(contract?.endDate ?? '');
  const [valueVnd, setValueVnd] = React.useState<number>(contract?.valueVnd ?? 0);
  const [valueInWords, setValueInWords] = React.useState(contract?.valueInWords ?? '');
  const [partnerTaxId, setPartnerTaxId] = React.useState(contract?.partner.taxId ?? '');
  const [partnerBankAccount, setPartnerBankAccount] = React.useState(contract?.partner.bankAccount ?? '');
  const [partnerEmail, setPartnerEmail] = React.useState(contract?.partner.email ?? '');

  // Modals
  const [inviteOpen, setInviteOpen] = React.useState(false);
  const [inviteDays, setInviteDays] = React.useState(7);
  const [confirmAction, setConfirmAction] = React.useState<
    null | 'send_review' | 'mark_signed' | 'mark_in_progress' | 'liquidate'
  >(null);

  React.useEffect(() => {
    if (!contract) return;
    setFormTitle(contract.title);
    setStartDate(contract.startDate);
    setEndDate(contract.endDate);
    setValueVnd(contract.valueVnd);
    setValueInWords(contract.valueInWords);
    setPartnerTaxId(contract.partner.taxId);
    setPartnerBankAccount(contract.partner.bankAccount);
    setPartnerEmail(contract.partner.email);
  }, [contract]);

  if (!contract) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Không tìm thấy hồ sơ hợp đồng"
        description="Hồ sơ có thể không tồn tại hoặc mã đường dẫn chưa chính xác."
        action={
          <Button variant="outline" onClick={() => navigate('/contracts')}>
            Quay lại Sổ hợp đồng
          </Button>
        }
      />
    );
  }

  const expectedWords = numberToVietnameseWords(valueVnd);
  const dateErrs = validateDateRange(startDate, endDate);
  const valErrs = validateValueMatch(valueVnd, valueInWords, expectedWords);
  const taxErr = validateTaxId(partnerTaxId);
  const bankErr = validateBankAccount(partnerBankAccount);
  const hasValidationErrors = Boolean(
    dateErrs.startDate || dateErrs.endDate || valErrs.valueVnd || valErrs.valueInWords || taxErr || bankErr,
  );

  const canEditFields =
    currentRole === 'creator' &&
    ['draft', 'needs_revision', 'waiting_partner'].includes(contract.status);

  const livePreviewContract = {
    ...contract,
    title: formTitle,
    startDate,
    endDate,
    valueVnd,
    valueInWords,
    partner: {
      ...contract.partner,
      taxId: partnerTaxId,
      bankAccount: partnerBankAccount,
      email: partnerEmail,
    },
  };

  const handleSaveChanges = () => {
    if (hasValidationErrors) {
      pushToast({
        title: 'Chưa thể lưu hồ sơ',
        description: 'Vui lòng khắc phục các lỗi kiểm tra dữ liệu (MST, STK, ngày, giá trị bằng chữ).',
        variant: 'error',
      });
      return;
    }
    updateContract(
      contract.id,
      (prev) => ({
        ...prev,
        title: formTitle,
        startDate,
        endDate,
        valueVnd,
        valueInWords,
        updatedAt: new Date().toISOString(),
        partner: {
          ...prev.partner,
          taxId: partnerTaxId,
          bankAccount: partnerBankAccount,
          email: partnerEmail,
        },
      }),
      'Cập nhật thông tin động hồ sơ hợp đồng.',
    );
    pushToast({
      title: 'Đã lưu thay đổi hồ sơ',
      description: `Bản xem trước PDF A4 của ${contract.code} đã được đồng bộ.`,
      variant: 'success',
    });
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPartnerInvite(contract.id, partnerEmail, inviteDays);
    setInviteOpen(false);
  };

  return (
    <div className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Quay lại
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-ink tabular-nums sm:text-2xl">
              {contract.code}
            </h1>
            <StatusBadge status={contract.status} />
            <PriorityBadge priority={contract.priority} />
            <span className="rounded bg-subtle px-2 py-0.5 text-xs font-semibold text-ink-secondary tabular-nums">
              {contract.version}
            </span>
          </div>
          <p className="text-sm text-ink-secondary">{contract.title}</p>
        </div>

        {/* Role-specific Lifecycle Actions */}
        {currentRole === 'creator' && (
          <div className="flex flex-wrap items-center gap-2">
            {canEditFields && (
              <>
                <Button variant="outline" onClick={() => setInviteOpen(true)}>
                  <KeyRound className="h-4 w-4" />
                  Mời đối tác (Link + OTP)
                </Button>
                <Button variant="secondary" onClick={handleSaveChanges}>
                  <Save className="h-4 w-4" />
                  Lưu thay đổi
                </Button>
                <Button
                  disabled={hasValidationErrors}
                  onClick={() => setConfirmAction('send_review')}
                >
                  <Send className="h-4 w-4" />
                  Gửi thẩm định
                </Button>
              </>
            )}

            {contract.status === 'approved' && (
              <Button variant="success" onClick={() => setConfirmAction('mark_signed')}>
                <FileSignature className="h-4 w-4" />
                Ghi nhận đã ký kết
              </Button>
            )}

            {contract.status === 'signed' && (
              <Button onClick={() => setConfirmAction('mark_in_progress')}>
                <PlayCircle className="h-4 w-4" />
                Chuyển Đang thực hiện
              </Button>
            )}

            {contract.status === 'in_progress' && (
              <Button variant="outline" onClick={() => setConfirmAction('liquidate')}>
                <Archive className="h-4 w-4" />
                Thanh lý & Lưu trữ
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Revision / Rejection Alert Banners */}
      {contract.status === 'needs_revision' && contract.reviewNote && (
        <div className="rounded-xl border border-orange-300 bg-orange-50 p-4 text-xs text-orange-950 dark:border-orange-800 dark:bg-orange-950/40 dark:text-orange-200">
          <p className="font-semibold">Ý kiến yêu cầu chỉnh sửa từ Bộ phận Thẩm định:</p>
          <p className="mt-1 leading-relaxed">{contract.reviewNote}</p>
        </div>
      )}

      {contract.status === 'rejected' && contract.rejectionReason && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-950 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200">
          <p className="font-semibold">Lý do từ chối phê duyệt:</p>
          <p className="mt-1 leading-relaxed">{contract.rejectionReason}</p>
        </div>
      )}

      {/* HEMIS V2.0 Sync Panel */}
      {can('hemis.sync') && ['approved','signed','in_progress','liquidated'].includes(contract.status) && <Card className="border-primary/30">
        <CardHeader className="py-3.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Database className="h-4 w-4 text-primary" />
              <CardTitle className="text-sm">Đồng bộ dữ liệu chuẩn HEMIS V2.0</CardTitle>
              <HelpPopover title="Luồng API đồng bộ HEMIS V2.0" align="start">
                <p>
                  Hệ thống kết nối tới Kho Nhân sự & Hợp đồng độc lập theo đúng chuẩn Bộ GD&ĐT: lấy{' '}
                  <code>Bearer Token</code> qua <code>POST /connect/token</code> trước khi đẩy dữ liệu.
                </p>
                <p>
                  • <strong>Đồng bộ db3 (JSON):</strong> Ghi hồ sơ vào bảng <code>_CANBO_HOSO_HOPDONG</code> hoặc{' '}
                  <code>_CANBO_HOSO_HOPDONG_THINHGIANG</code>.
                </p>
                <p>
                  • <strong>Ký số XML db16:</strong> Đóng gói thẻ <code>&lt;DuLieuKySo&gt;</code> kèm chữ ký SHA-256 gửi
                  lên cổng <code>db16</code>.
                </p>
              </HelpPopover>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                disabled={syncingMode !== null}
                onClick={async () => {
                  setSyncingMode('db3');
                  await syncContractHemis(contract.id, 'db3');
                  setSyncingMode(null);
                }}
              >
                <Database className="h-3.5 w-3.5" />
                {syncingMode === 'db3' ? 'Đang gửi db3...' : 'Đồng bộ db3'}
              </Button>
              <Button
                size="sm"
                disabled={syncingMode !== null}
                onClick={async () => {
                  setSyncingMode('db16');
                  await syncContractHemis(contract.id, 'db16');
                  setSyncingMode(null);
                }}
              >
                <FileSignature className="h-3.5 w-3.5" />
                {syncingMode === 'db16' ? 'Đang ký XML...' : 'Ký số XML db16'}
              </Button>
            </div>
          </div>
        </CardHeader>
        {hemisSyncLogs.some((l) => l.contractId === contract.id) && (
          <CardContent className="pt-0">
            <div className="space-y-1.5 rounded-xl border border-line bg-subtle/40 p-3 text-xs">
              {hemisSyncLogs
                .filter((l) => l.contractId === contract.id)
                .slice(0, 3)
                .map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <span className="mr-2 rounded bg-primary-subtle px-1.5 py-0.5 font-mono text-[10px] font-bold text-primary uppercase">
                        {log.mode}
                      </span>
                      <span className="font-medium text-ink">{log.message}</span>
                      <span className="ml-2 font-mono text-[10px] text-ink-muted">
                        ({log.idKeyOrIks})
                      </span>
                    </div>
                    <span className="text-[11px] text-ink-muted tabular-nums">
                      {formatDateTimeVi(log.timestamp)}
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        )}
      </Card>}

      {/* 8-stage Stepper */}
      <Card>
        <CardContent className="pt-4">
          <WorkflowStepper contract={contract} compact />
        </CardContent>
      </Card>

      {/* Split View: Left Form/Clauses & Right A4 Preview / Versions */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-5 xl:col-span-6">
          {/* Partner Invite Banner if active */}
          {contract.partnerInvite && (
            <Card className="border-indigo-200 bg-indigo-50/40 dark:border-indigo-900 dark:bg-indigo-950/20">
              <CardContent className="space-y-2.5 p-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-900 dark:text-indigo-200">
                    <KeyRound className="h-4 w-4" />
                    Phiên mời Đối tác đang hoạt động
                  </span>
                  <span className="text-[11px] text-indigo-700 dark:text-indigo-300 tabular-nums">
                    Hết hạn: {formatDateTimeVi(contract.partnerInvite.expiresAt)}
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-2 rounded-lg border border-indigo-200/80 bg-surface p-3 sm:grid-cols-2 dark:border-indigo-900">
                  <div>
                    <p className="text-[11px] text-ink-muted">Mã liên kết mời</p>
                    <p className="font-semibold text-ink tabular-nums">{contract.partnerInvite.token}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-muted">Mã OTP xác thực (Demo)</p>
                    <p className="font-bold tracking-widest text-primary tabular-nums">
                      {contract.partnerInvite.otpCode}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard?.writeText(
                        `Link: ${contract.partnerInvite?.token} | OTP: ${contract.partnerInvite?.otpCode}`,
                      );
                      pushToast({ title: 'Đã sao chép mã mời & OTP', variant: 'info' });
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Sao chép thông tin mời
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      switchRole('partner');
                      navigate(`/partner/verify?token=${contract.partnerInvite?.token}`);
                    }}
                  >
                    Mở thử ở góc nhìn Đối tác
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Editable / Readonly Form */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CardTitle>Thông tin hợp đồng & Đối tác</CardTitle>
                <HelpPopover title="Chế độ chỉnh sửa hồ sơ">
                  <p>
                    {canEditFields
                      ? 'Bạn đang ở trạng thái được phép sửa dữ liệu; bản xem trước A4 bên phải sẽ cập nhật tức thời.'
                      : 'Hồ sơ đã chuyển sang bước thẩm định / phê duyệt nên được khóa chỉ-đọc để bảo toàn phiên bản.'}
                  </p>
                </HelpPopover>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Tên hợp đồng" htmlFor="det-title">
                <Input
                  id="det-title"
                  value={formTitle}
                  disabled={!canEditFields}
                  onChange={(e) => setFormTitle(e.target.value)}
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Ngày bắt đầu" htmlFor="det-start" error={dateErrs.startDate}>
                  <Input
                    id="det-start"
                    type="date"
                    value={startDate}
                    disabled={!canEditFields}
                    hasError={Boolean(dateErrs.startDate)}
                    onChange={(e) => setStartDate(e.target.value)}
                  />
                </FormField>
                <FormField label="Ngày kết thúc" htmlFor="det-end" error={dateErrs.endDate}>
                  <Input
                    id="det-end"
                    type="date"
                    value={endDate}
                    disabled={!canEditFields}
                    hasError={Boolean(dateErrs.endDate)}
                    onChange={(e) => setEndDate(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Giá trị hợp đồng (VNĐ)" htmlFor="det-val" error={valErrs.valueVnd}>
                  <Input
                    id="det-val"
                    type="number"
                    value={valueVnd}
                    disabled={!canEditFields}
                    hasError={Boolean(valErrs.valueVnd)}
                    onChange={(e) => {
                      const n = Number(e.target.value);
                      setValueVnd(Number.isNaN(n) ? 0 : n);
                      setValueInWords(numberToVietnameseWords(Number.isNaN(n) ? 0 : n));
                    }}
                    className="tabular-nums font-semibold"
                  />
                </FormField>
                <FormField
                  label="Giá trị bằng chữ"
                  htmlFor="det-words"
                  error={valErrs.valueInWords}
                  badge={
                    !valErrs.valueInWords ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="h-3 w-3" /> Đã khớp số tiền
                      </span>
                    ) : undefined
                  }
                >
                  <Input
                    id="det-words"
                    value={valueInWords}
                    disabled={!canEditFields}
                    hasError={Boolean(valErrs.valueInWords)}
                    onChange={(e) => setValueInWords(e.target.value)}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField label="Mã số thuế đối tác" htmlFor="det-tax" error={taxErr}>
                  <Input
                    id="det-tax"
                    value={partnerTaxId}
                    disabled={!canEditFields}
                    hasError={Boolean(taxErr)}
                    onChange={(e) => setPartnerTaxId(e.target.value)}
                    className="tabular-nums"
                  />
                </FormField>
                <FormField label="Số tài khoản thụ hưởng" htmlFor="det-bank" error={bankErr}>
                  <Input
                    id="det-bank"
                    value={partnerBankAccount}
                    disabled={!canEditFields}
                    hasError={Boolean(bankErr)}
                    onChange={(e) => setPartnerBankAccount(e.target.value)}
                    className="tabular-nums"
                  />
                </FormField>
              </div>

              <FormField label="Email đối tác" htmlFor="det-email">
                <Input
                  id="det-email"
                  value={partnerEmail}
                  disabled={!canEditFields}
                  onChange={(e) => setPartnerEmail(e.target.value)}
                />
              </FormField>
            </CardContent>
          </Card>

          {/* Locked Clauses */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                Điều khoản cố định ({contract.clauses.length})
                <HelpPopover title="Cơ chế khóa điều khoản">
                  <p>
                    Điều khoản cố định không thể sửa trực tiếp. Mọi đề xuất thay đổi từ Bên B phải qua luồng Ngoại lệ do
                    Bộ phận Thẩm định quyết định.
                  </p>
                </HelpPopover>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {contract.clauses.map((cl) => (
                <div key={cl.id} className="rounded-lg border border-line bg-subtle/40 p-3.5 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ink">
                      {cl.code}. {cl.title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                      <Lock className="h-2.5 w-2.5" />
                      {cl.locked ? 'Chỉ đọc (Khóa)' : 'Mẫu đối tác'}
                    </span>
                  </div>
                  <p className="leading-relaxed text-ink-secondary">{cl.content}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Pane: Tabs A4 PDF Preview & Version History */}
        <div className="xl:col-span-6">
          <Tabs.Root defaultValue="preview" className="space-y-3">
            <Tabs.List className="inline-flex rounded-lg border border-line bg-surface p-1">
              <Tabs.Trigger
                value="preview"
                className="rounded-md px-3.5 py-1.5 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                Xem trước & Sinh PDF (A4)
              </Tabs.Trigger>
              <Tabs.Trigger
                value="versions"
                className="inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                <History className="h-3.5 w-3.5" />
                Lịch sử phiên bản ({contract.versions.length})
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="preview">
              <ContractA4Preview contract={livePreviewContract} highlightChanges />
            </Tabs.Content>

            <Tabs.Content value="versions">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Lịch sử phiên bản</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {[...contract.versions].reverse().map((ver, idx) => (
                    <div key={`${ver.version}-${idx}`} className="rounded-lg border border-line p-3.5 text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded bg-primary-subtle px-2 py-0.5 font-bold text-primary tabular-nums">
                            {ver.version}
                          </span>
                          <span className="font-semibold text-ink">{ver.authorName}</span>
                          <span className="text-ink-muted">({ver.authorRole})</span>
                        </div>
                        <span className="text-[11px] text-ink-muted tabular-nums">
                          {formatDateTimeVi(ver.createdAt)}
                        </span>
                      </div>
                      <p className="text-ink-secondary">{ver.summary}</p>
                      {ver.changes.length > 0 && (
                        <div className="space-y-1 rounded bg-subtle/60 p-2.5">
                          {ver.changes.map((ch, i) => (
                            <div key={i} className="grid grid-cols-1 gap-1 sm:grid-cols-3 text-[11px]">
                              <span className="font-semibold text-ink">{ch.field}</span>
                              <span className="text-red-700 line-through dark:text-red-400">{ch.before}</span>
                              <span className="font-medium text-emerald-700 dark:text-emerald-400">{ch.after}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Tabs.Content>
          </Tabs.Root>
        </div>
      </div>

      {/* Invite Partner Modal */}
      <Dialog.Root open={inviteOpen} onOpenChange={setInviteOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-base font-semibold text-ink">
                Mời đối tác điền thông tin (Link + OTP)
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="rounded p-1 text-ink-muted hover:bg-subtle cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Hệ thống sẽ tạo liên kết bảo mật có thời hạn và mã OTP 6 chữ số gửi qua email. Đối tác chỉ được điền trường cấp phép và không thể sửa điều khoản khóa.
            </p>
            <form onSubmit={handleInviteSubmit} className="mt-4 space-y-4">
              <FormField label="Email đối tác nhận liên kết" htmlFor="inv-email" required>
                <Input
                  id="inv-email"
                  type="email"
                  required
                  value={partnerEmail}
                  onChange={(e) => setPartnerEmail(e.target.value)}
                />
              </FormField>
              <FormField label="Thời hạn hiệu lực liên kết (ngày)" htmlFor="inv-days" required>
                <Input
                  id="inv-days"
                  type="number"
                  min={1}
                  max={14}
                  value={inviteDays}
                  onChange={(e) => setInviteDays(Number(e.target.value) || 7)}
                  className="tabular-nums"
                />
              </FormField>
              <div className="flex justify-end gap-2 pt-2">
                <Dialog.Close asChild>
                  <Button variant="outline">Hủy</Button>
                </Dialog.Close>
                <Button type="submit">Phát hành Link & OTP</Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Lifecycle Confirmation Modals */}
      <ConfirmModal
        open={confirmAction === 'send_review'}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Xác nhận gửi hồ sơ đi thẩm định?"
        description={`Hồ sơ ${contract.code} sẽ được khóa chỉnh sửa và chuyển sang hàng đợi Bộ phận Pháp lý / Kế hoạch - Tài chính.`}
        confirmLabel="Xác nhận gửi thẩm định"
        onConfirm={() => {
          handleSaveChanges();
          transitionContractStatus(
            contract.id,
            'pending_review',
            'Đơn vị hoàn tất soạn thảo và gửi thẩm định Pháp chế & KH-TC.',
          );
          pushToast({ title: 'Đã chuyển hồ sơ sang Chờ thẩm định', variant: 'success' });
        }}
      />

      <ConfirmModal
        open={confirmAction === 'mark_signed'}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Xác nhận ghi nhận hợp đồng đã ký kết?"
        description="Hồ sơ sẽ chuyển sang trạng thái Đã ký và lưu ngày ký chính thức vào sổ đăng ký."
        confirmLabel="Xác nhận Đã ký"
        confirmVariant="success"
        onConfirm={() => {
          transitionContractStatus(contract.id, 'signed', 'Hai bên đã hoàn tất ký kết bản chính thức.');
          pushToast({ title: 'Đã ghi nhận trạng thái Đã ký', variant: 'success' });
        }}
      />

      <ConfirmModal
        open={confirmAction === 'mark_in_progress'}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Chuyển hợp đồng sang Đang thực hiện?"
        description="Kích hoạt chế độ theo dõi các mốc nghiệm thu, chứng từ thanh toán và nhắc hạn."
        confirmLabel="Bắt đầu theo dõi thực hiện"
        onConfirm={() => {
          transitionContractStatus(contract.id, 'in_progress', 'Bắt đầu triển khai và theo dõi mốc nghĩa vụ.');
          pushToast({ title: 'Hợp đồng đã chuyển sang Đang thực hiện', variant: 'success' });
        }}
      />

      <ConfirmModal
        open={confirmAction === 'liquidate'}
        onOpenChange={(o) => !o && setConfirmAction(null)}
        title="Xác nhận Thanh lý & Lưu trữ hồ sơ?"
        description="Thao tác này đánh dấu hai bên đã hoàn tất toàn bộ nghĩa vụ và chuyển hợp đồng sang kho lưu trữ bất biến."
        confirmLabel="Xác nhận Thanh lý & Lưu trữ"
        confirmVariant="warning"
        requireReason
        reasonLabel="Số biên bản thanh lý & chứng từ tham chiếu"
        reasonPlaceholder="VD: Biên bản thanh lý số BBTL-2026-014 và chứng từ quyết toán KH-TC..."
        onConfirm={(reason) => {
          transitionContractStatus(contract.id, 'liquidated', reason);
          pushToast({ title: 'Đã hoàn tất thanh lý và lưu trữ hợp đồng', variant: 'success' });
        }}
      />
    </div>
  );
}
