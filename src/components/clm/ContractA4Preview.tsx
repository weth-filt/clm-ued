import { FileCheck2, Lock, Printer, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useClm } from '@/context/ClmContext';
import { INITIAL_TEMPLATES } from '@/mock/data';
import type { Contract } from '@/types/clm';
import { formatCurrencyVnd, formatDateVi } from '@/utils/format';

export function ContractA4Preview({
  contract,
  showPrintButton = true,
  highlightChanges = false,
}: {
  contract: Contract;
  showPrintButton?: boolean;
  highlightChanges?: boolean;
}) {
  const { templates } = useClm();
  const template =
    templates.find((t) => t.id === contract.templateId) ??
    INITIAL_TEMPLATES.find((t) => t.id === contract.templateId);

  const handlePrint = () => {
    window.print();
  };

  const numberDisplay =
    template?.contractNumberSuffix && !contract.code.endsWith(template.contractNumberSuffix)
      ? `${contract.code}${template.contractNumberSuffix}`
      : contract.code;

  const legalBases = template?.legalBases?.length
    ? template.legalBases
    : [
        'Căn cứ Bộ luật Dân sự số 91/2015/QH13 và các văn bản pháp luật hiện hành có liên quan;',
        'Căn cứ Quy chế tổ chức, hoạt động của Đơn vị và nhu cầu, năng lực thực tế của hai bên.',
      ];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line bg-subtle/60 px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-ink">
            <FileCheck2 className="h-4 w-4 text-primary" />
            Xem trước văn bản chuẩn A4 ({contract.version})
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200">
            <ShieldCheck className="h-3 w-3" /> Đã ẩn danh toàn bộ tên riêng
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-slate-200/80 px-2 py-0.5 text-[11px] text-slate-800 dark:bg-slate-800 dark:text-slate-200">
            <Lock className="h-3 w-3" /> Điều khoản cố định (Khóa)
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-blue-100 px-2 py-0.5 text-[11px] text-blue-900 dark:bg-blue-950 dark:text-blue-200">
            <Sparkles className="h-3 w-3" /> Dữ liệu động từ biểu mẫu
          </span>
        </div>
        {showPrintButton && (
          <Button size="sm" variant="outline" onClick={handlePrint}>
            <Printer className="h-3.5 w-3.5" />
            In / Xuất PDF (A4)
          </Button>
        )}
      </div>

      <div className="overflow-x-auto rounded-xl border border-line bg-slate-200/60 p-3 sm:p-5 dark:bg-slate-900/70">
        <article className="a4-paper a4-print-area mx-auto w-full max-w-[794px] rounded-sm border border-slate-300 bg-white px-6 py-8 text-[13px] leading-[1.65] text-slate-900 sm:px-12 sm:py-10">
          {/* Top Compliance & ISO Metadata Strip */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-dashed border-slate-300 pb-2 font-sans text-[11px] text-slate-600">
            <span>
              {contract.sourceType === 'ued_template'
                ? 'BIỂU MẪU HỢP ĐỒNG CHUẨN (ĐÃ ẨN DANH TÊN RIÊNG) — CLM'
                : 'HỒ SƠ ĐĂNG KÝ THEO MẪU ĐỐI TÁC (ĐÃ ẨN DANH) — CLM'}
            </span>
            <span className="tabular-nums font-medium">
              {template?.isoFormCode ? `${template.isoFormCode} | ` : ''}Phiên bản: {contract.version}
            </span>
          </div>

          {/* Header chuẩn hành chính Việt Nam */}
          <div className="grid grid-cols-1 gap-4 text-center sm:grid-cols-2">
            <div>
              <p className="text-[12px] font-normal uppercase">CƠ QUAN CHỦ QUẢN / ĐẠI HỌC [MẪU]</p>
              <p className="text-[12px] font-bold uppercase">CƠ SỞ ĐÀO TẠO / ĐƠN VỊ SỰ NGHIỆP</p>
              <div className="mx-auto mt-1 h-[1px] w-28 bg-slate-800" />
              <p className="mt-2 text-[12px] tabular-nums">
                Số: <span className="rounded bg-blue-50 px-1 font-semibold text-blue-950">{numberDisplay}</span>
              </p>
            </div>
            <div>
              <p className="text-[12px] font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="text-[13px] font-bold">Độc lập – Tự do – Hạnh phúc</p>
              <div className="mx-auto mt-1 h-[1px] w-36 bg-slate-800" />
              <p className="mt-2 italic text-[12px] tabular-nums">
                Ngày {formatDateVi(contract.createdAt)}
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="my-6 text-center">
            <h2 className="text-[16px] font-bold uppercase tracking-wide text-slate-950">
              {contract.templateName
                .replace(/^Mẫu \d+:\s*/i, '')
                .replace(/\s*\(Mẫu B05\.QT\.TC-01\)/i, '')}
            </h2>
            <p className="mt-1 text-[13px] italic text-slate-700">
              (Nội dung:{' '}
              <span className="rounded bg-blue-50 px-1 font-medium not-italic text-blue-950">
                {contract.title}
              </span>
              )
            </p>
          </div>

          {/* Legal Bases (Căn cứ pháp lý) */}
          <div className="mb-4 space-y-1.5 text-justify">
            {legalBases.map((line, index) => (
              <p key={index} className="indent-6 text-[12.5px] italic text-slate-800">
                {line}
              </p>
            ))}
            <p className="pt-1 indent-6 text-[12.5px]">
              Hôm nay, ngày {formatDateVi(contract.createdAt)}, chúng tôi gồm các bên dưới đây:
            </p>
          </div>

          {/* Parties (Đã ẩn danh tên riêng) */}
          <div className="space-y-3 text-justify">
            <div className="rounded border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[12.5px] font-bold uppercase">
                {template?.partyARoleLabel ?? 'BÊN A: CƠ SỞ ĐÀO TẠO / ĐƠN VỊ SỬ DỤNG'}
              </p>
              <p>Địa chỉ trụ sở: [Địa chỉ trụ sở Cơ quan / Đơn vị Bên A – Đã ẩn danh]</p>
              <p className="tabular-nums">
                Điện thoại cơ quan: [Số điện thoại đơn vị] | Mã số thuế đơn vị: [Mã số thuế Bên A]
              </p>
              <p>
                Bộ phận / Đơn vị chủ trì:{' '}
                <span className="rounded bg-blue-50 px-1 font-medium text-blue-950">{contract.unitName}</span>
              </p>
              <p>
                Đại diện theo pháp luật (hoặc người được ủy quyền):{' '}
                <span className="rounded bg-blue-50 px-1 font-medium text-blue-950">{contract.approverName}</span>
              </p>
            </div>

            <div className="rounded border border-blue-200 bg-blue-50/40 p-3">
              <p className="text-[12.5px] font-bold uppercase">
                {template?.partyBRoleLabel ?? 'BÊN B (ĐỐI TÁC / NGƯỜI KÝ HỢP ĐỒNG)'}:{' '}
                <span className="rounded bg-blue-100/80 px-1 text-blue-950">
                  {contract.partner.name || '[Tên cá nhân / tổ chức Bên B – Ẩn danh]'}
                </span>
              </p>
              <p>
                Đại diện / Người ký kết:{' '}
                <span className="rounded bg-blue-100/70 px-1 font-medium text-blue-950">
                  {contract.partner.representative || '—'}
                </span>{' '}
                – Chức vụ / Vị trí:{' '}
                <span className="rounded bg-blue-100/70 px-1 text-blue-950">
                  {contract.partner.position || '—'}
                </span>
              </p>
              <p className="tabular-nums">
                Mã số thuế:{' '}
                <span className="rounded bg-blue-100/70 px-1 font-semibold text-blue-950">
                  {contract.partner.taxId || '—'}
                </span>{' '}
                | Điện thoại:{' '}
                <span className="rounded bg-blue-100/70 px-1 text-blue-950">
                  {contract.partner.phone || '—'}
                </span>{' '}
                | Email:{' '}
                <span className="rounded bg-blue-100/70 px-1 text-blue-950">
                  {contract.partner.email || '—'}
                </span>
              </p>
              <p>
                Địa chỉ:{' '}
                <span className="rounded bg-blue-100/70 px-1 text-blue-950">
                  {contract.partner.address || '—'}
                </span>
              </p>
              <p className="tabular-nums">
                Số tài khoản:{' '}
                <span className="rounded bg-blue-100/70 px-1 font-semibold text-blue-950">
                  {contract.partner.bankAccount || '—'}
                </span>{' '}
                tại{' '}
                <span className="rounded bg-blue-100/70 px-1 text-blue-950">
                  {contract.partner.bankName || '—'}
                </span>
              </p>
            </div>
          </div>

          {/* Dynamic Fields & Value */}
          <div className="mt-5 space-y-2 border-t border-slate-200 pt-4">
            <h3 className="text-[13px] font-bold uppercase">
              THÔNG TIN NGHIỆP VỤ, THỜI HẠN & GIÁ TRỊ HỢP ĐỒNG (TRƯỜNG DỮ LIỆU ĐỘNG)
            </h3>
            <p className="tabular-nums">
              • Thời gian thực hiện hợp đồng: Từ ngày{' '}
              <span className="rounded bg-blue-100/70 px-1 font-semibold text-blue-950">
                {formatDateVi(contract.startDate)}
              </span>{' '}
              đến ngày{' '}
              <span className="rounded bg-blue-100/70 px-1 font-semibold text-blue-950">
                {formatDateVi(contract.endDate)}
              </span>
              .
            </p>
            <p className="tabular-nums">
              • Tổng giá trị / Kinh phí dự kiến:{' '}
              <span className="rounded bg-blue-100/70 px-1 font-bold text-blue-950">
                {formatCurrencyVnd(contract.valueVnd)}
              </span>
            </p>
            <p>
              • Bằng chữ:{' '}
              <span className="rounded bg-blue-100/70 px-1 font-medium italic text-blue-950">
                {contract.valueInWords || '(Chưa khớp giá trị bằng chữ)'}
              </span>
              .
            </p>
            {Object.entries(contract.dynamicData).map(([k, v]) => {
              const fieldLabel = template?.dynamicFields.find((f) => f.key === k)?.label ?? k;
              return (
                <p key={k}>
                  • {fieldLabel}:{' '}
                  <span className="rounded bg-blue-100/70 px-1 text-blue-950">{v || '—'}</span>
                </p>
              );
            })}
            {template?.workflowFormsNote && (
              <div className="mt-2 rounded border border-slate-300 bg-slate-50 p-2.5 font-sans text-[11.5px] leading-relaxed text-slate-700">
                <strong>Hồ sơ / Phụ lục quy chuẩn đi kèm:</strong> {template.workflowFormsNote}
              </div>
            )}
            {contract.partnerFileAttachment && (
              <p className="rounded border border-amber-300 bg-amber-50 p-2 font-sans text-xs text-amber-900">
                Tệp mẫu đối tác đính kèm: <strong>{contract.partnerFileAttachment.name}</strong> (
                {contract.partnerFileAttachment.sizeKb} KB) — {contract.partnerFileAttachment.note}
              </p>
            )}
          </div>

          {/* Clauses */}
          <div className="mt-5 space-y-3 border-t border-slate-200 pt-4">
            <h3 className="text-[13px] font-bold uppercase">
              NỘI DUNG CÁC ĐIỀU KHOẢN THỎA THUẬN ({contract.clauses.length} ĐIỀU)
            </h3>
            {contract.clauses.map((clause) => (
              <div
                key={clause.id}
                className={
                  clause.modifiedFromStandard && highlightChanges
                    ? 'rounded border border-amber-400 bg-amber-50/70 p-3'
                    : clause.locked
                      ? 'rounded border border-slate-200 bg-slate-50/90 p-3'
                      : 'rounded border border-slate-200 p-3'
                }
              >
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <p className="font-bold text-slate-950">
                    {clause.code}. {clause.title}
                  </p>
                  <div className="flex items-center gap-1.5 font-sans">
                    {clause.locked && (
                      <span className="inline-flex items-center gap-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                        <Lock className="h-2.5 w-2.5" /> Khóa cố định
                      </span>
                    )}
                    {clause.modifiedFromStandard && (
                      <span className="inline-flex items-center rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-semibold text-amber-950">
                        Đã điều chỉnh theo ngoại lệ
                      </span>
                    )}
                  </div>
                </div>
                <p className="text-justify">{clause.content}</p>
              </div>
            ))}
          </div>

          {/* Signatures */}
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6 text-center">
            <div>
              <p className="text-[12.5px] font-bold uppercase">
                {template?.signaturePartyBTitle ?? 'ĐẠI DIỆN BÊN B'}
              </p>
              <p className="text-[11.5px] italic text-slate-600">(Ký, ghi rõ họ tên)</p>
              <div className="my-8 font-sans text-[11px] text-slate-400">
                {contract.status === 'signed' ||
                contract.status === 'in_progress' ||
                contract.status === 'liquidated'
                  ? '[ĐÃ KÝ XÁC NHẬN]'
                  : '[CHỜ KÝ KẾT]'}
              </div>
              <p className="font-bold">{contract.partner.representative || '[Đại diện Bên B – Ẩn danh]'}</p>
            </div>
            <div>
              <p className="text-[12.5px] font-bold uppercase">
                {template?.signaturePartyATitle ?? 'ĐẠI DIỆN BÊN A'}
              </p>
              <p className="text-[11.5px] italic text-slate-600">(Ký tên, đóng dấu)</p>
              <div className="my-8 font-sans text-[11px] text-slate-400">
                {contract.status === 'signed' ||
                contract.status === 'in_progress' ||
                contract.status === 'liquidated'
                  ? `[ĐÃ KÝ XÁC NHẬN NGÀY ${formatDateVi(contract.signedDate)}]`
                  : '[CHƯA PHÁT HÀNH KÝ]'}
              </div>
              <p className="font-bold">{contract.approverName}</p>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
