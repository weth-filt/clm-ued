import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Dialog from '@radix-ui/react-dialog';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileWarning,
  Lock,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ContractA4Preview } from '@/components/clm/ContractA4Preview';
import { WorkflowStepper } from '@/components/clm/WorkflowStepper';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { FormField, Input, SelectInput, Textarea } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateTimeVi, formatDateVi } from '@/utils/format';
import {
  validateBankAccount,
  validateEmail,
  validatePhone,
  validateTaxId,
} from '@/utils/validation';

export function PartnerContractPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const {
    contracts,
    templates,
    updateContract,
    submitPartnerException,
    transitionContractStatus,
    pushToast,
  } = useClm();

  const contract = contracts.find(
    (c) => c.partnerInvite?.token.toLowerCase() === (token ?? '').toLowerCase(),
  );

  const template = templates.find((t) => t.id === contract?.templateId);

  const [rep, setRep] = React.useState(contract?.partner.representative ?? '');
  const [position, setPosition] = React.useState(contract?.partner.position ?? '');
  const [taxId, setTaxId] = React.useState(contract?.partner.taxId ?? '');
  const [address, setAddress] = React.useState(contract?.partner.address ?? '');
  const [phone, setPhone] = React.useState(contract?.partner.phone ?? '');
  const [email, setEmail] = React.useState(contract?.partner.email ?? '');
  const [bankAccount, setBankAccount] = React.useState(contract?.partner.bankAccount ?? '');
  const [bankName, setBankName] = React.useState(contract?.partner.bankName ?? '');
  const [dynamicData, setDynamicData] = React.useState<Record<string, string>>(contract?.dynamicData ?? {});

  const [excModalOpen, setExcModalOpen] = React.useState(false);
  const [excClauseId, setExcClauseId] = React.useState(contract?.clauses[0]?.id ?? '');
  const [excReason, setExcReason] = React.useState('');
  const [excProposal, setExcProposal] = React.useState('');
  const [submitModalOpen, setSubmitModalOpen] = React.useState(false);

  React.useEffect(() => {
    if (!contract) return;
    setRep(contract.partner.representative);
    setPosition(contract.partner.position);
    setTaxId(contract.partner.taxId);
    setAddress(contract.partner.address);
    setPhone(contract.partner.phone);
    setEmail(contract.partner.email);
    setBankAccount(contract.partner.bankAccount);
    setBankName(contract.partner.bankName);
    setDynamicData(contract.dynamicData);
    setExcClauseId(contract.clauses[0]?.id ?? '');
  }, [contract]);

  if (!contract || !contract.partnerInvite) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Liên kết mời không hợp lệ hoặc đã hết hạn"
        description="Vui lòng quay lại màn hình xác thực Link & OTP để nhập lại thông tin phiên làm việc."
        action={
          <Button onClick={() => navigate('/partner/verify')}>
            Về trang xác thực OTP
          </Button>
        }
      />
    );
  }

  const taxErr = validateTaxId(taxId);
  const bankErr = validateBankAccount(bankAccount);
  const emailErr = validateEmail(email);
  const phoneErr = validatePhone(phone);
  const hasErrors = Boolean(taxErr || bankErr || emailErr || phoneErr || !rep.trim());

  const partnerEditableDynFields = (template?.dynamicFields ?? []).filter((f) => f.editableByPartner);

  const liveContract = {
    ...contract,
    partner: {
      ...contract.partner,
      representative: rep,
      position,
      taxId,
      address,
      phone,
      email,
      bankAccount,
      bankName,
    },
    dynamicData,
  };

  const handleSavePartnerInfo = () => {
    if (hasErrors) {
      pushToast({
        title: 'Thông tin chưa hợp lệ',
        description: 'Vui lòng kiểm tra lại Mã số thuế, Số tài khoản, Email và Số điện thoại.',
        variant: 'error',
      });
      return;
    }
    updateContract(
      contract.id,
      (prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        partner: {
          ...prev.partner,
          representative: rep.trim(),
          position: position.trim(),
          taxId: taxId.trim(),
          address: address.trim(),
          phone: phone.trim(),
          email: email.trim(),
          bankAccount: bankAccount.trim(),
          bankName: bankName.trim(),
        },
        dynamicData,
        partnerInvite: prev.partnerInvite
          ? { ...prev.partnerInvite, verified: true }
          : prev.partnerInvite,
      }),
      'Đối tác cập nhật các trường thông tin được cấp phép qua Cổng OTP.',
    );
    pushToast({ title: 'Đã lưu thông tin đối tác', variant: 'success' });
  };

  const handleSubmitException = (e: React.FormEvent) => {
    e.preventDefault();
    const clause = contract.clauses.find((c) => c.id === excClauseId);
    if (!clause || excReason.trim().length < 8 || excProposal.trim().length < 10) return;

    submitPartnerException(contract.id, {
      clauseId: clause.id,
      clauseCode: clause.code,
      clauseTitle: clause.title,
      reason: excReason.trim(),
      proposedContent: excProposal.trim(),
    });
    setExcReason('');
    setExcProposal('');
    setExcModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Session Banner */}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" /> Đã xác thực OTP
            </span>
            <span className="font-bold text-primary tabular-nums">{contract.code}</span>
            <StatusBadge status={contract.status} size="sm" />
          </div>
          <h1 className="text-lg font-bold text-ink">{contract.title}</h1>
          <p className="flex items-center gap-1.5 text-xs text-ink-secondary tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            Phiên làm việc có hiệu lực đến: <strong className="text-ink">{formatDateTimeVi(contract.partnerInvite.expiresAt)}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" onClick={() => setExcModalOpen(true)}>
            <FileWarning className="h-4 w-4 text-amber-600" />
            Đề nghị ngoại lệ
          </Button>
          <Button
            disabled={hasErrors}
            onClick={() => setSubmitModalOpen(true)}
          >
            <Send className="h-4 w-4" />
            Gửi xác nhận cho Trường
          </Button>
        </div>
      </div>

      {/* Shared Progress Tracker */}
      <Card>
        <CardContent className="pt-4">
          <WorkflowStepper contract={contract} compact />
        </CardContent>
      </Card>

      <Tabs.Root defaultValue="form" className="space-y-4">
        <Tabs.List className="inline-flex w-full rounded-lg border border-line bg-surface p-1 sm:w-auto">
          <Tabs.Trigger
            value="form"
            className="flex-1 rounded-md px-4 py-2 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:flex-initial cursor-pointer"
          >
            1. Biểu mẫu thông tin & Điều khoản khóa
          </Tabs.Trigger>
          <Tabs.Trigger
            value="preview"
            className="flex-1 rounded-md px-4 py-2 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground sm:flex-initial cursor-pointer"
          >
            2. Xem trước văn bản A4
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="form" className="space-y-5">
          {/* Read-only Summary from UED */}
          <Card className="bg-subtle/30">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-sm">
                <Lock className="h-4 w-4 text-ink-muted" />
                Thông tin do Trường ĐH Sư phạm thiết lập (Chỉ đọc)
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div>
                <p className="text-ink-muted">Đơn vị chủ trì</p>
                <p className="mt-0.5 font-semibold text-ink">{contract.unitName}</p>
              </div>
              <div>
                <p className="text-ink-muted">Tổng giá trị hợp đồng</p>
                <p className="mt-0.5 font-bold text-primary tabular-nums">{formatCurrencyVnd(contract.valueVnd)}</p>
              </div>
              <div>
                <p className="text-ink-muted">Thời hạn hiệu lực</p>
                <p className="mt-0.5 font-semibold text-ink tabular-nums">
                  {formatDateVi(contract.startDate)} → {formatDateVi(contract.endDate)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Permitted Editable Fields for Partner */}
          <Card>
            <CardHeader className="flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2">
                <CardTitle>Thông tin Bên B được cấp phép điền</CardTitle>
                <HelpPopover title="Phạm vi điền thông tin">
                  <p>
                    Bạn chỉ cần kiểm tra và điền các ô bên dưới (Mã số thuế, Số tài khoản thụ hưởng và thông số chuyên
                    môn được cấp phép). Các thông tin giá trị, thời hạn do đơn vị chủ trì thiết lập ở trên được khóa chỉ
                    đọc.
                  </p>
                </HelpPopover>
              </div>
              <Button size="sm" variant="secondary" onClick={handleSavePartnerInfo}>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Lưu tạm
              </Button>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label="Người đại diện ký kết" htmlFor="pt-rep" required error={!rep.trim() ? 'Bắt buộc nhập.' : undefined}>
                <Input id="pt-rep" value={rep} onChange={(e) => setRep(e.target.value)} />
              </FormField>
              <FormField label="Chức vụ" htmlFor="pt-pos">
                <Input id="pt-pos" value={position} onChange={(e) => setPosition(e.target.value)} />
              </FormField>
              <FormField label="Mã số thuế (10 hoặc 13 chữ số)" htmlFor="pt-tax" required error={taxErr}>
                <Input
                  id="pt-tax"
                  value={taxId}
                  onChange={(e) => setTaxId(e.target.value)}
                  hasError={Boolean(taxErr)}
                  className="tabular-nums"
                />
              </FormField>
              <FormField label="Số điện thoại liên hệ" htmlFor="pt-phone" required error={phoneErr}>
                <Input
                  id="pt-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  hasError={Boolean(phoneErr)}
                  className="tabular-nums"
                />
              </FormField>
              <FormField label="Email nhận thông báo" htmlFor="pt-email" required error={emailErr}>
                <Input
                  id="pt-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  hasError={Boolean(emailErr)}
                />
              </FormField>
              <FormField label="Số tài khoản ngân hàng thụ hưởng" htmlFor="pt-bank" required error={bankErr}>
                <Input
                  id="pt-bank"
                  value={bankAccount}
                  onChange={(e) => setBankAccount(e.target.value)}
                  hasError={Boolean(bankErr)}
                  className="tabular-nums"
                />
              </FormField>
              <FormField label="Tên ngân hàng / Chi nhánh" htmlFor="pt-bname" className="sm:col-span-2">
                <Input id="pt-bname" value={bankName} onChange={(e) => setBankName(e.target.value)} />
              </FormField>
              <FormField label="Địa chỉ trụ sở" htmlFor="pt-addr" className="sm:col-span-2">
                <Input id="pt-addr" value={address} onChange={(e) => setAddress(e.target.value)} />
              </FormField>

              {partnerEditableDynFields.map((field) => (
                <FormField
                  key={field.key}
                  label={field.label}
                  htmlFor={`pt-dyn-${field.key}`}
                  hint="Trường nghiệp vụ được cấp phép cho Đối tác xác nhận"
                  className={field.type === 'textarea' ? 'sm:col-span-2' : ''}
                >
                  {field.type === 'textarea' ? (
                    <Textarea
                      id={`pt-dyn-${field.key}`}
                      value={dynamicData[field.key] ?? ''}
                      onChange={(e) => setDynamicData((p) => ({ ...p, [field.key]: e.target.value }))}
                    />
                  ) : (
                    <Input
                      id={`pt-dyn-${field.key}`}
                      value={dynamicData[field.key] ?? ''}
                      onChange={(e) => setDynamicData((p) => ({ ...p, [field.key]: e.target.value }))}
                    />
                  )}
                </FormField>
              ))}
            </CardContent>
          </Card>

          {/* Locked Fixed Clauses (Read-Only + Lock Icon) */}
          <Card>
            <CardHeader className="flex-col gap-2 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                Điều khoản cố định ({contract.clauses.length})
                <HelpPopover title="Thương lượng điều khoản cố định">
                  <p>
                    Các điều khoản chuẩn không thể sửa trực tiếp. Nếu cần thương lượng điều chỉnh, hãy bấm nút{' '}
                    <strong>Gửi đề nghị ngoại lệ</strong> để Bộ phận Pháp chế xem xét.
                  </p>
                </HelpPopover>
              </CardTitle>
              <Button size="sm" variant="outline" onClick={() => setExcModalOpen(true)}>
                <FileWarning className="h-3.5 w-3.5 text-amber-600" />
                Gửi đề nghị ngoại lệ
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {contract.clauses.map((cl) => (
                <div key={cl.id} className="rounded-lg border border-line bg-subtle/50 p-4 text-xs space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-ink">
                      {cl.code}. {cl.title}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
                      <Lock className="h-3 w-3" /> Chỉ đọc (Khóa)
                    </span>
                  </div>
                  <p className="leading-relaxed text-ink-secondary">{cl.content}</p>
                </div>
              ))}

              {contract.exceptionRequests.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-line pt-4">
                  <p className="text-xs font-semibold text-ink">
                    Đề nghị ngoại lệ đã gửi ({contract.exceptionRequests.length}):
                  </p>
                  {contract.exceptionRequests.map((ex) => (
                    <div key={ex.id} className="rounded-lg border border-amber-300 bg-amber-50/50 p-3 text-xs dark:border-amber-800 dark:bg-amber-950/30">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-ink">
                          {ex.clauseCode}: {ex.clauseTitle}
                        </span>
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200">
                          {ex.status === 'pending'
                            ? 'Đang chờ Pháp chế xem xét'
                            : ex.status === 'accepted'
                              ? 'Đã chấp nhận'
                              : 'Đã từ chối'}
                        </span>
                      </div>
                      <p className="mt-1 text-ink-secondary">Lý do: {ex.reason}</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Tabs.Content>

        <Tabs.Content value="preview">
          <ContractA4Preview contract={liveContract} />
        </Tabs.Content>
      </Tabs.Root>

      {/* Exception Proposal Modal */}
      <Dialog.Root open={excModalOpen} onOpenChange={setExcModalOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px]" />
          <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[94vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <Dialog.Title className="text-base font-semibold text-ink">
                Gửi Đề nghị ngoại lệ điều khoản cố định
              </Dialog.Title>
              <Dialog.Close asChild>
                <button type="button" className="rounded p-1 text-ink-muted hover:bg-subtle cursor-pointer">
                  <X className="h-4 w-4" />
                </button>
              </Dialog.Close>
            </div>
            <p className="mt-1 text-xs text-ink-secondary">
              Đề nghị sẽ được chuyển trực tiếp tới Bộ phận Thẩm định Pháp lý của Trường để xem xét Chấp nhận (tạo phiên bản mới) hoặc Từ chối (giữ nguyên).
            </p>

            <form onSubmit={handleSubmitException} className="mt-4 space-y-3.5">
              <FormField label="Chọn điều khoản cố định muốn đề xuất sửa" htmlFor="ex-cl" required>
                <SelectInput
                  id="ex-cl"
                  value={excClauseId}
                  onChange={(e) => setExcClauseId(e.target.value)}
                >
                  {contract.clauses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code}: {c.title}
                    </option>
                  ))}
                </SelectInput>
              </FormField>

              <FormField label="Lý do đề nghị ngoại lệ (tối thiểu 8 ký tự)" htmlFor="ex-reason" required>
                <Textarea
                  id="ex-reason"
                  required
                  minLength={8}
                  value={excReason}
                  onChange={(e) => setExcReason(e.target.value)}
                  placeholder="Nêu rõ căn cứ thực tiễn hoặc yêu cầu đặc thù..."
                  rows={2}
                />
              </FormField>

              <FormField label="Nội dung điều khoản đề xuất thay thế" htmlFor="ex-prop" required>
                <Textarea
                  id="ex-prop"
                  required
                  minLength={10}
                  value={excProposal}
                  onChange={(e) => setExcProposal(e.target.value)}
                  placeholder="Nhập dự thảo câu chữ đề nghị điều chỉnh..."
                  rows={3}
                />
              </FormField>

              <div className="flex justify-end gap-2 pt-2">
                <Dialog.Close asChild>
                  <Button variant="outline">Hủy bỏ</Button>
                </Dialog.Close>
                <Button type="submit" variant="warning">
                  Gửi đề nghị ngoại lệ
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {/* Confirm Submit Back to UED */}
      <ConfirmModal
        open={submitModalOpen}
        onOpenChange={setSubmitModalOpen}
        title="Gửi xác nhận thông tin lại cho Trường ĐH Sư phạm?"
        description="Thông tin đối tác đã điền (và mọi đề nghị ngoại lệ nếu có) sẽ được chuyển sang Bộ phận Thẩm định của Trường."
        confirmLabel="Xác nhận & Gửi đi"
        confirmVariant="primary"
        onConfirm={() => {
          handleSavePartnerInfo();
          transitionContractStatus(
            contract.id,
            'pending_review',
            'Đối tác đã xác thực OTP, hoàn tất điền thông tin được cấp phép và gửi lại Trường thẩm định.',
          );
          pushToast({
            title: 'Đã gửi xác nhận hồ sơ thành công',
            description: 'Hồ sơ đã chuyển sang hàng đợi Thẩm định của Trường ĐH Sư phạm.',
            variant: 'success',
          });
        }}
      />
    </div>
  );
}
