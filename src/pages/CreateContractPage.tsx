import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertCircle,
  CheckCircle2,
  FilePlus2,
  Lock,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import type { Contract, PriorityLevel } from '@/types/clm';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField, Input, SelectInput, Textarea } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { numberToVietnameseWords } from '@/utils/format';
import {
  type ContractValidationErrors,
  validateBankAccount,
  validateDateRange,
  validateEmail,
  validatePhone,
  validateTaxId,
  validateValueMatch,
} from '@/utils/validation';

export function CreateContractPage() {
  const { templates, contracts, users, currentUser, createContract } = useClm();
  const navigate = useNavigate();

  const [mode, setMode] = React.useState<'ued_template' | 'partner_template'>('ued_template');
  const [selectedTemplateId, setSelectedTemplateId] = React.useState<string>(
    templates[0]?.id ?? 'tpl-01-hdld',
  );

  const selectedTemplate = React.useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) ?? templates[0],
    [templates, selectedTemplateId],
  );

  // Common Form State
  const [title, setTitle] = React.useState('');
  const [priority, setPriority] = React.useState<PriorityLevel>('normal');
  const [startDate, setStartDate] = React.useState('2027-01-05');
  const [endDate, setEndDate] = React.useState('2027-06-30');
  const [valueVnd, setValueVnd] = React.useState<number>(65000000);
  const [valueInWords, setValueInWords] = React.useState<string>(numberToVietnameseWords(65000000));
  const [autoSyncWords, setAutoSyncWords] = React.useState<boolean>(true);

  const [partnerName, setPartnerName] = React.useState('');
  const [partnerRep, setPartnerRep] = React.useState('');
  const [partnerPosition, setPartnerPosition] = React.useState('Giám đốc');
  const [partnerTaxId, setPartnerTaxId] = React.useState('');
  const [partnerAddress, setPartnerAddress] = React.useState('');
  const [partnerEmail, setPartnerEmail] = React.useState('');
  const [partnerPhone, setPartnerPhone] = React.useState('');
  const [partnerBankAccount, setPartnerBankAccount] = React.useState('');
  const [partnerBankName, setPartnerBankName] = React.useState(
    'Ngân hàng Thương mại – Chi nhánh Mẫu ẩn danh',
  );

  const [dynamicData, setDynamicData] = React.useState<Record<string, string>>({});
  const [partnerFileName, setPartnerFileName] = React.useState<string>('');
  const [partnerFileNote, setPartnerFileNote] = React.useState<string>(
    'Hợp đồng theo mẫu của đối tác gửi ngày 10/12/2026 — đề nghị Pháp chế & KH-TC thẩm định toàn diện.',
  );

  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [submittedOnce, setSubmittedOnce] = React.useState(false);

  const handleValueChange = (raw: string) => {
    const num = Number(raw);
    setValueVnd(Number.isNaN(num) ? 0 : num);
    if (autoSyncWords) {
      setValueInWords(numberToVietnameseWords(Number.isNaN(num) ? 0 : num));
    }
  };

  const expectedWords = React.useMemo(() => numberToVietnameseWords(valueVnd), [valueVnd]);

  const errors: ContractValidationErrors = React.useMemo(() => {
    const errs: ContractValidationErrors = {};
    if (title.trim().length < 10) errs.title = 'Tiêu đề hợp đồng cần tối thiểu 10 ký tự rõ ràng.';
    const dErr = validateDateRange(startDate, endDate);
    if (dErr.startDate) errs.startDate = dErr.startDate;
    if (dErr.endDate) errs.endDate = dErr.endDate;

    const vErr = validateValueMatch(valueVnd, valueInWords, expectedWords);
    if (vErr.valueVnd) errs.valueVnd = vErr.valueVnd;
    if (vErr.valueInWords) errs.valueInWords = vErr.valueInWords;

    if (!partnerName.trim()) errs.partnerName = 'Tên tổ chức/cá nhân đối tác là bắt buộc.';
    if (!partnerRep.trim()) errs.partnerRepresentative = 'Người đại diện ký kết là bắt buộc.';
    const taxErr = validateTaxId(partnerTaxId);
    if (taxErr) errs.partnerTaxId = taxErr;
    const emailErr = validateEmail(partnerEmail);
    if (emailErr) errs.partnerEmail = emailErr;
    const phoneErr = validatePhone(partnerPhone);
    if (phoneErr) errs.partnerPhone = phoneErr;
    const bankErr = validateBankAccount(partnerBankAccount);
    if (bankErr) errs.partnerBankAccount = bankErr;
    if (!partnerBankName.trim()) errs.partnerBankName = 'Vui lòng nhập tên ngân hàng / Kho bạc.';

    if (mode === 'partner_template' && !partnerFileName.trim()) {
      errs.partnerFileName = 'Bắt buộc đính kèm tệp hợp đồng gốc của đối tác (.pdf hoặc .docx).';
    }
    return errs;
  }, [
    title,
    startDate,
    endDate,
    valueVnd,
    valueInWords,
    expectedWords,
    partnerName,
    partnerRep,
    partnerTaxId,
    partnerEmail,
    partnerPhone,
    partnerBankAccount,
    partnerBankName,
    mode,
    partnerFileName,
  ]);

  const showErr = (field: string) => (touched[field] || submittedOnce ? errors[field] : undefined);

  const fillQuickSample = () => {
    if (mode === 'ued_template') {
      setTitle(`${selectedTemplate.shortName} – Năm học 2026–2027 (Hồ sơ mẫu đã ẩn danh)`);
      if (selectedTemplate.id === 'tpl-01-hdld') {
        setPartnerName('Người lao động Chuyên môn Mẫu (Đã ẩn danh tên riêng)');
        setPartnerRep('Người lao động Chuyên môn Mẫu');
        setPartnerPosition('Giảng viên / Chuyên viên');
        setValueVnd(96000000);
        setValueInWords(numberToVietnameseWords(96000000));
      } else if (selectedTemplate.id === 'tpl-02-hdtg') {
        setPartnerName('Giảng viên Thỉnh giảng Mẫu (Đã ẩn danh tên riêng)');
        setPartnerRep('Giảng viên Thỉnh giảng Mẫu');
        setPartnerPosition('Giảng viên thỉnh giảng');
        setValueVnd(27000000);
        setValueInWords(numberToVietnameseWords(27000000));
      } else {
        setPartnerName('Đơn vị Cung cấp Dịch vụ / Phần mềm Mẫu (Đã ẩn danh)');
        setPartnerRep('Người đại diện Bên B (Mẫu ẩn danh)');
        setPartnerPosition('Giám đốc');
        setValueVnd(95000000);
        setValueInWords(numberToVietnameseWords(95000000));
      }
      setPartnerTaxId('0100000999');
      setPartnerAddress('Địa chỉ liên hệ mẫu đã ẩn danh');
      setPartnerEmail('benb.demo@clm-template.edu.vn');
      setPartnerPhone('0900000999');
      setPartnerBankAccount('00090000650009');
      const dyn: Record<string, string> = {};
      selectedTemplate.dynamicFields.forEach((f) => {
        dyn[f.key] = f.placeholder.replace(/^VD:\s*/i, '');
      });
      setDynamicData(dyn);
    } else {
      setTitle('Hợp đồng cung cấp dịch vụ phần mềm chuyên dụng (Mẫu đối tác – Đã ẩn danh)');
      setPartnerName('Đơn vị Đối tác Công nghệ Mẫu (Đã ẩn danh)');
      setPartnerRep('Người đại diện Đối tác (Mẫu ẩn danh)');
      setPartnerPosition('Phó Giám đốc');
      setPartnerTaxId('0100000888');
      setPartnerAddress('Địa chỉ trụ sở đối tác mẫu đã ẩn danh');
      setPartnerEmail('doitac.demo@edutech-template.vn');
      setPartnerPhone('0900000888');
      setPartnerBankAccount('00088000120008');
      setValueVnd(120000000);
      setValueInWords(numberToVietnameseWords(120000000));
      setPartnerFileName('HopDong_MauDoiTac_AnDanh_v1.pdf');
    }
  };

  const handleSubmit = (submitForReview: boolean) => {
    setSubmittedOnce(true);
    if (Object.keys(errors).length > 0) return;

    const defaultReviewer = users.find((u) => u.role === 'reviewer');
    const defaultApprover = users.find((u) => u.role === 'approver');

    const seq = String(contracts.length + 15).padStart(3, '0');
    const nowIso = new Date().toISOString();
    const newId = `ctr-${Date.now()}`;
    const newContract: Contract = {
      id: newId,
      code: `HĐ-2026-${seq}`,
      title: title.trim(),
      templateId: mode === 'ued_template' ? selectedTemplate.id : 'partner_custom',
      templateName: mode === 'ued_template' ? selectedTemplate.name : 'Hợp đồng theo mẫu đối tác',
      category: mode === 'ued_template' ? selectedTemplate.category : 'Hợp đồng theo mẫu đối tác',
      sourceType: mode,
      partnerFileAttachment:
        mode === 'partner_template'
          ? {
              name: partnerFileName,
              sizeKb: 980,
              uploadedAt: nowIso,
              note: partnerFileNote,
            }
          : undefined,
      unitId: currentUser.unitId,
      unitName: currentUser.unitName,
      creatorId: currentUser.id,
      creatorName: currentUser.fullName,
      reviewerId: defaultReviewer?.id ?? 'usr-reviewer-1',
      reviewerName: defaultReviewer?.fullName ?? 'ThS. Chuyên viên Thẩm định Pháp chế (Mẫu ẩn danh)',
      approverId: defaultApprover?.id ?? 'usr-approver-1',
      approverName: defaultApprover?.fullName ?? 'PGS.TS. Lãnh đạo Cấp cao 02 (Phó Hiệu trưởng – Mẫu ẩn danh)',
      approvalLevelLabel:
        valueVnd >= 50000000 || mode === 'partner_template'
          ? 'Ban Giám hiệu (Theo ma trận phân cấp)'
          : 'Trưởng đơn vị theo ủy quyền',
      status: submitForReview ? 'pending_review' : 'draft',
      priority,
      version: 'v1.0',
      createdAt: nowIso,
      updatedAt: nowIso,
      startDate,
      endDate,
      valueVnd,
      valueInWords: valueInWords.trim(),
      partner: {
        name: partnerName.trim(),
        representative: partnerRep.trim(),
        position: partnerPosition.trim(),
        taxId: partnerTaxId.trim(),
        address: partnerAddress.trim() || 'Địa chỉ liên hệ mẫu đã ẩn danh',
        email: partnerEmail.trim(),
        phone: partnerPhone.trim(),
        bankAccount: partnerBankAccount.trim(),
        bankName: partnerBankName.trim(),
      },
      dynamicData,
      clauses:
        mode === 'ued_template'
          ? selectedTemplate.fixedClauses.map((c) => ({ ...c }))
          : [
              {
                id: 'cl-custom-init',
                code: 'Điều khoản đối tác',
                title: 'Hồ sơ theo tệp gốc của đối tác',
                content: `Đính kèm tệp ${partnerFileName}. Lưu ý bắt buộc: Không được bỏ qua quy trình thẩm định Pháp lý và Kế hoạch - Tài chính.`,
                locked: false,
              },
            ],
      exceptionRequests: [],
      versions: [
        {
          version: 'v1.0',
          createdAt: nowIso,
          authorName: currentUser.fullName,
          authorRole: 'Người tạo',
          summary:
            mode === 'partner_template'
              ? 'Đăng ký mới hợp đồng theo mẫu đối tác kèm tệp gốc.'
              : `Khởi tạo hồ sơ từ ${selectedTemplate.name}.`,
          changes: [{ field: 'Giá trị hợp đồng', before: '—', after: `${valueVnd.toLocaleString('vi-VN')} VNĐ` }],
        },
      ],
      timeline: [
        {
          id: `tl-${Date.now()}`,
          toStatus: submitForReview ? 'pending_review' : 'draft',
          actorName: currentUser.fullName,
          actorRole: 'Người tạo',
          timestamp: nowIso,
          version: 'v1.0',
          reason: submitForReview
            ? 'Khởi tạo và chuyển thẳng sang hàng đợi Thẩm định.'
            : 'Khởi tạo bản nháp hồ sơ hợp đồng.',
        },
      ],
    };

    createContract(newContract);
    navigate(`/contracts/${newId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Khởi tạo hợp đồng mới</h1>
          <HelpPopover title="Hướng dẫn khởi tạo hợp đồng" align="start">
            <p>
              <strong>1. Mẫu chuẩn (Đã ẩn danh):</strong> Gồm đầy đủ điều khoản pháp lý cố định bị khóa cứng; bạn và đối
              tác chỉ điền các trường dữ liệu động.
            </p>
            <p>
              <strong>2. Mẫu đối tác:</strong> Dùng khi đối tác yêu cầu biểu mẫu riêng; bắt buộc đính kèm tệp gốc (.pdf /
              .docx) và phải qua thẩm định Pháp chế & KH-TC.
            </p>
            {selectedTemplate?.workflowFormsNote && (
              <p className="border-t border-line pt-1.5">
                <strong>Hồ sơ đi kèm ({selectedTemplate.code}):</strong> {selectedTemplate.workflowFormsNote}
              </p>
            )}
          </HelpPopover>
        </div>
        <Button variant="outline" size="sm" onClick={fillQuickSample}>
          <Sparkles className="h-3.5 w-3.5" />
          Điền nhanh dữ liệu mẫu
        </Button>
      </div>

      <Tabs.Root
        value={mode}
        onValueChange={(v) => setMode(v as 'ued_template' | 'partner_template')}
        className="space-y-4"
      >
        <Tabs.List className="inline-flex w-full flex-col gap-1.5 rounded-xl border border-line bg-surface p-1.5 sm:w-auto sm:flex-row">
          <Tabs.Trigger
            value="ued_template"
            className="rounded-lg px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
          >
            1. Mẫu hợp đồng chuẩn ({templates.length})
          </Tabs.Trigger>
          <Tabs.Trigger
            value="partner_template"
            className="rounded-lg px-3.5 py-2 text-xs font-semibold text-ink-secondary transition-colors data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
          >
            2. Theo mẫu đối tác
          </Tabs.Trigger>
        </Tabs.List>

        <Tabs.Content value="ued_template" className="space-y-3">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {templates.map((tpl) => {
              const active = tpl.id === selectedTemplateId;
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(tpl.id)}
                  className={
                    active
                      ? 'flex flex-col justify-between rounded-xl border-2 border-primary bg-primary-subtle/50 p-3.5 text-left transition-colors cursor-pointer'
                      : 'flex flex-col justify-between rounded-xl border border-line bg-surface p-3.5 text-left hover:border-primary/50 transition-colors cursor-pointer'
                  }
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
                        Đã ẩn danh
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-primary tabular-nums">
                        {tpl.contractNumberSuffix ? `...${tpl.contractNumberSuffix}` : tpl.code}
                      </span>
                    </div>
                    <h3 className="mt-2 text-xs font-bold leading-snug text-ink">{tpl.name}</h3>
                    {tpl.isoFormCode && (
                      <p className="mt-1 font-mono text-[10.5px] font-medium text-primary">{tpl.isoFormCode}</p>
                    )}
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-2 text-[11px] font-medium text-primary">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="h-3 w-3" />
                      {tpl.fixedClauses.length} điều khoản
                    </span>
                    <span className="text-ink-muted">{tpl.dynamicFields.length} trường động</span>
                  </div>
                </button>
              );
            })}
          </div>
        </Tabs.Content>

        <Tabs.Content value="partner_template">
          <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-2.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
            <span className="inline-flex items-center gap-2 font-medium">
              <ShieldAlert className="h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
              Bắt buộc đính kèm tệp hợp đồng gốc của đối tác và qua thẩm định Pháp chế & KH-TC.
            </span>
          </div>
        </Tabs.Content>
      </Tabs.Root>

      {/* Validation summary banner if submit attempted with errors */}
      {submittedOnce && Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs text-red-900 dark:border-red-900 dark:bg-red-950/50 dark:text-red-200"
        >
          <p className="flex items-center gap-2 font-semibold">
            <AlertCircle className="h-4 w-4" />
            Phát hiện {Object.keys(errors).length} trường chưa hợp lệ. Vui lòng kiểm tra thông báo chi tiết bên dưới:
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form Inputs */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CardTitle>Thông tin chung & Giá trị hợp đồng</CardTitle>
                <HelpPopover title="Kiểm tra dữ liệu tự động">
                  <p>
                    Hệ thống tự kiểm tra ngày kết thúc phải sau ngày bắt đầu và tự động chuyển đổi tổng giá trị VNĐ sang
                    số tiền bằng chữ chuẩn tiếng Việt để tránh sai lệch khi in A4.
                  </p>
                </HelpPopover>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField label="Tên / Trích yếu hợp đồng" htmlFor="ctr-title" required error={showErr('title')}>
                <Input
                  id="ctr-title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, title: true }))}
                  hasError={Boolean(showErr('title'))}
                  placeholder="VD: Hợp đồng thỉnh giảng học phần Trí tuệ nhân tạo – HK2 2026–2027"
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <FormField label="Ngày bắt đầu hiệu lực" htmlFor="ctr-start" required error={showErr('startDate')}>
                  <Input
                    id="ctr-start"
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, startDate: true }))}
                    hasError={Boolean(showErr('startDate'))}
                  />
                </FormField>

                <FormField label="Ngày kết thúc dự kiến" htmlFor="ctr-end" required error={showErr('endDate')}>
                  <Input
                    id="ctr-end"
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, endDate: true }))}
                    hasError={Boolean(showErr('endDate'))}
                  />
                </FormField>

                <FormField label="Mức độ ưu tiên" htmlFor="ctr-prio">
                  <SelectInput
                    id="ctr-prio"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as PriorityLevel)}
                  >
                    <option value="normal">Bình thường</option>
                    <option value="high">Ưu tiên cao</option>
                    <option value="urgent">Khẩn</option>
                  </SelectInput>
                </FormField>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label="Tổng giá trị hợp đồng (VNĐ)"
                  htmlFor="ctr-val"
                  required
                  error={showErr('valueVnd')}
                  hint="Nhập số nguyên dương; hệ thống tự đối chiếu bằng chữ."
                >
                  <Input
                    id="ctr-val"
                    type="number"
                    min={0}
                    step={100000}
                    value={valueVnd}
                    onChange={(e) => handleValueChange(e.target.value)}
                    onBlur={() => setTouched((p) => ({ ...p, valueVnd: true }))}
                    hasError={Boolean(showErr('valueVnd'))}
                    className="tabular-nums font-semibold"
                  />
                </FormField>

                <FormField
                  label="Giá trị bằng chữ (Tự khớp)"
                  htmlFor="ctr-words"
                  required
                  error={showErr('valueInWords')}
                  badge={
                    <label className="inline-flex items-center gap-1.5 text-[11px] text-primary cursor-pointer">
                      <input
                        type="checkbox"
                        checked={autoSyncWords}
                        onChange={(e) => {
                          setAutoSyncWords(e.target.checked);
                          if (e.target.checked) setValueInWords(expectedWords);
                        }}
                      />
                      Tự động khớp
                    </label>
                  }
                >
                  <Input
                    id="ctr-words"
                    value={valueInWords}
                    onChange={(e) => {
                      setAutoSyncWords(false);
                      setValueInWords(e.target.value);
                    }}
                    onBlur={() => setTouched((p) => ({ ...p, valueInWords: true }))}
                    hasError={Boolean(showErr('valueInWords'))}
                  />
                </FormField>
              </div>

              {mode === 'partner_template' ? (
                <div className="space-y-3 rounded-xl border border-line bg-subtle/40 p-4">
                  <FormField
                    label="Đính kèm tệp hợp đồng gốc của đối tác (.pdf, .docx)"
                    htmlFor="partner-file"
                    required
                    error={showErr('partnerFileName')}
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Input
                        id="partner-file"
                        value={partnerFileName}
                        onChange={(e) => setPartnerFileName(e.target.value)}
                        placeholder="Chưa chọn tệp — bấm tải tệp mẫu hoặc nhập tên tệp..."
                        hasError={Boolean(showErr('partnerFileName'))}
                        className="flex-1"
                      />
                      <label className="inline-flex h-9.5 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-xs font-medium text-ink hover:bg-subtle cursor-pointer">
                        <Upload className="h-3.5 w-3.5" />
                        Chọn tệp
                        <input
                          type="file"
                          accept=".pdf,.doc,.docx"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) setPartnerFileName(f.name);
                          }}
                        />
                      </label>
                    </div>
                  </FormField>
                  <FormField label="Ghi chú phạm vi thẩm định gửi Pháp chế & KH-TC" htmlFor="partner-note">
                    <Textarea
                      id="partner-note"
                      value={partnerFileNote}
                      onChange={(e) => setPartnerFileNote(e.target.value)}
                      rows={2}
                    />
                  </FormField>
                </div>
              ) : (
                <div className="space-y-3 border-t border-line pt-4">
                  <p className="text-xs font-semibold text-ink">
                    Trường dữ liệu động theo {selectedTemplate.name}
                  </p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {selectedTemplate.dynamicFields.map((field) => (
                      <FormField
                        key={field.key}
                        label={field.label}
                        htmlFor={`dyn-${field.key}`}
                        hint={field.validationRule}
                        badge={
                          field.editableByPartner ? (
                            <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                              Đối tác được điền
                            </span>
                          ) : undefined
                        }
                        className={field.type === 'textarea' ? 'sm:col-span-2' : ''}
                      >
                        {field.type === 'textarea' ? (
                          <Textarea
                            id={`dyn-${field.key}`}
                            value={dynamicData[field.key] ?? ''}
                            onChange={(e) =>
                              setDynamicData((prev) => ({ ...prev, [field.key]: e.target.value }))
                            }
                            placeholder={field.placeholder}
                          />
                        ) : (
                          <Input
                            id={`dyn-${field.key}`}
                            type={field.type === 'number' ? 'number' : 'text'}
                            value={dynamicData[field.key] ?? ''}
                            onChange={(e) =>
                              setDynamicData((prev) => ({ ...prev, [field.key]: e.target.value }))
                            }
                            placeholder={field.placeholder}
                          />
                        )}
                      </FormField>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CardTitle>Thông tin Đối tác (Bên B)</CardTitle>
                <HelpPopover title="Lưu ý bảo mật dữ liệu mẫu">
                  <p>
                    Khi chạy thử nghiệm theo mẫu của Cô, vui lòng dùng thông tin ẩn danh (không nhập tên thật cá nhân,
                    CCCD hay số tài khoản ngân hàng thật).
                  </p>
                  <p>
                    Bạn cũng có thể lưu nháp trước rồi bấm <strong>Mời đối tác (Link + OTP)</strong> để Bên B tự điền.
                  </p>
                </HelpPopover>
              </div>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Tên tổ chức / Cá nhân đối tác"
                htmlFor="p-name"
                required
                error={showErr('partnerName')}
                className="sm:col-span-2"
              >
                <Input
                  id="p-name"
                  value={partnerName}
                  onChange={(e) => setPartnerName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerName: true }))}
                  hasError={Boolean(showErr('partnerName'))}
                  placeholder="VD: Công ty TNHH Giải pháp Giáo dục Miền Trung (Giả lập)"
                />
              </FormField>

              <FormField
                label="Người đại diện ký kết"
                htmlFor="p-rep"
                required
                error={showErr('partnerRepresentative')}
              >
                <Input
                  id="p-rep"
                  value={partnerRep}
                  onChange={(e) => setPartnerRep(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerRepresentative: true }))}
                  hasError={Boolean(showErr('partnerRepresentative'))}
                />
              </FormField>

              <FormField label="Chức vụ" htmlFor="p-pos">
                <Input
                  id="p-pos"
                  value={partnerPosition}
                  onChange={(e) => setPartnerPosition(e.target.value)}
                />
              </FormField>

              <FormField
                label="Mã số thuế (10 hoặc 13 số)"
                htmlFor="p-tax"
                required
                error={showErr('partnerTaxId')}
              >
                <Input
                  id="p-tax"
                  value={partnerTaxId}
                  onChange={(e) => setPartnerTaxId(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerTaxId: true }))}
                  hasError={Boolean(showErr('partnerTaxId'))}
                  placeholder="0400000101"
                  className="tabular-nums"
                />
              </FormField>

              <FormField label="Số điện thoại liên hệ" htmlFor="p-phone" required error={showErr('partnerPhone')}>
                <Input
                  id="p-phone"
                  value={partnerPhone}
                  onChange={(e) => setPartnerPhone(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerPhone: true }))}
                  hasError={Boolean(showErr('partnerPhone'))}
                  placeholder="0905000101"
                  className="tabular-nums"
                />
              </FormField>

              <FormField
                label="Email nhận liên kết mời & OTP"
                htmlFor="p-email"
                required
                error={showErr('partnerEmail')}
              >
                <Input
                  id="p-email"
                  type="email"
                  value={partnerEmail}
                  onChange={(e) => setPartnerEmail(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerEmail: true }))}
                  hasError={Boolean(showErr('partnerEmail'))}
                  placeholder="doitac@donvi-demo.vn"
                />
              </FormField>

              <FormField
                label="Số tài khoản thụ hưởng (8–20 chữ số)"
                htmlFor="p-bank"
                required
                error={showErr('partnerBankAccount')}
              >
                <Input
                  id="p-bank"
                  value={partnerBankAccount}
                  onChange={(e) => setPartnerBankAccount(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerBankAccount: true }))}
                  hasError={Boolean(showErr('partnerBankAccount'))}
                  placeholder="00010000485001"
                  className="tabular-nums"
                />
              </FormField>

              <FormField
                label="Tên ngân hàng / Kho bạc"
                htmlFor="p-bank-name"
                required
                error={showErr('partnerBankName')}
                className="sm:col-span-2"
              >
                <Input
                  id="p-bank-name"
                  value={partnerBankName}
                  onChange={(e) => setPartnerBankName(e.target.value)}
                  onBlur={() => setTouched((p) => ({ ...p, partnerBankName: true }))}
                  hasError={Boolean(showErr('partnerBankName'))}
                />
              </FormField>

              <FormField label="Địa chỉ trụ sở đối tác" htmlFor="p-addr" className="sm:col-span-2">
                <Input
                  id="p-addr"
                  value={partnerAddress}
                  onChange={(e) => setPartnerAddress(e.target.value)}
                  placeholder="Địa chỉ giả lập kiểm thử..."
                />
              </FormField>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <Button variant="outline" onClick={() => navigate('/contracts')}>
              Hủy bỏ
            </Button>
            <Button variant="secondary" onClick={() => handleSubmit(false)}>
              Lưu bản nháp
            </Button>
            <Button onClick={() => handleSubmit(true)}>
              <FilePlus2 className="h-4 w-4" />
              Tạo & Gửi thẩm định ngay
            </Button>
          </div>
        </div>

        {/* Right Side: Template Locked Clauses Summary */}
        <div className="space-y-4 lg:col-span-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-primary" />
                Điều khoản cố định ({mode === 'ued_template' ? selectedTemplate.fixedClauses.length : 0})
                <HelpPopover title="Điều khoản cố định khóa cứng">
                  <p>
                    Các điều khoản pháp lý chuẩn của mẫu được khóa chỉ-đọc với Người tạo và Bên B. Nếu Bên B cần thương
                    lượng điều chỉnh, họ gửi <strong>Đề nghị ngoại lệ</strong> để Bộ phận Thẩm định xem xét.
                  </p>
                </HelpPopover>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {mode === 'ued_template' ? (
                selectedTemplate.fixedClauses.map((clause) => (
                  <div key={clause.id} className="rounded-lg border border-line bg-subtle/50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-ink">
                        {clause.code}: {clause.title}
                      </span>
                      <Lock className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                    </div>
                    <p className="leading-relaxed text-ink-secondary">{clause.content}</p>
                  </div>
                ))
              ) : (
                <div className="rounded-lg border border-dashed border-line-strong p-4 text-xs text-ink-secondary space-y-2">
                  <p className="font-semibold text-ink">Quy trình thẩm định bắt buộc:</p>
                  <ul className="space-y-1.5">
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      Kiểm tra tính hợp pháp và thẩm quyền ký kết
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      Kiểm tra nguồn kinh phí & chứng từ thanh toán (KH-TC)
                    </li>
                    <li className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      Trình Ban Giám hiệu phê duyệt trước khi ký
                    </li>
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
