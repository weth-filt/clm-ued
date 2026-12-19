import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as Tabs from '@radix-ui/react-tabs';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  GitCompare,
  Lock,
  RotateCcw,
  Send,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { ContractA4Preview } from '@/components/clm/ContractA4Preview';
import { WorkflowStepper } from '@/components/clm/WorkflowStepper';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { PriorityBadge, StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/States';
import { formatCurrencyVnd, formatDateTimeVi, formatDateVi } from '@/utils/format';

export function ReviewDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contracts, resolveExceptionRequest, transitionContractStatus, pushToast } = useClm();

  const contract = contracts.find((c) => c.id === id);

  const [modalMode, setModalMode] = React.useState<null | 'return' | 'forward'>(null);
  const [excModal, setExcModal] = React.useState<{
    exceptionId: string;
    clauseCode: string;
    decision: 'accepted' | 'rejected';
  } | null>(null);

  if (!contract) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Không tìm thấy hồ sơ thẩm định"
        description="Vui lòng quay lại Hàng đợi thẩm định để chọn hồ sơ khác."
        action={
          <Button variant="outline" onClick={() => navigate('/review/queue')}>
            Về Hàng đợi thẩm định
          </Button>
        }
      />
    );
  }

  const pendingExceptions = contract.exceptionRequests.filter((e) => e.status === 'pending');
  const canTakeReviewAction = contract.status === 'pending_review';

  return (
    <div className="space-y-5">
      {/* Header & Action Cluster */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/review/queue')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về Hàng đợi thẩm định
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-ink tabular-nums sm:text-2xl">
              Thẩm định: {contract.code}
            </h1>
            <StatusBadge status={contract.status} />
            <PriorityBadge priority={contract.priority} />
            <span className="rounded bg-subtle px-2 py-0.5 text-xs font-semibold text-ink-secondary tabular-nums">
              {contract.version}
            </span>
          </div>
          <p className="text-sm text-ink-secondary">{contract.title}</p>
        </div>

        {canTakeReviewAction && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="danger" onClick={() => setModalMode('return')}>
              <RotateCcw className="h-4 w-4" />
              Trả lại (Lý do bắt buộc)
            </Button>
            <Button
              variant="success"
              disabled={pendingExceptions.length > 0}
              title={
                pendingExceptions.length > 0
                  ? 'Cần xử lý xong tất cả đề nghị ngoại lệ trước khi chuyển duyệt'
                  : undefined
              }
              onClick={() => setModalMode('forward')}
            >
              <Send className="h-4 w-4" />
              Chuyển duyệt theo ma trận
            </Button>
          </div>
        )}
      </div>

      {pendingExceptions.length > 0 && canTakeReviewAction && (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" />
          <p>
            Hồ sơ đang có <strong>{pendingExceptions.length} đề nghị ngoại lệ điều khoản cố định</strong> chưa giải quyết.
            Thẩm định cần quyết định <strong>Chấp nhận (tạo phiên bản mới)</strong> hoặc{' '}
            <strong>Từ chối (giữ nguyên điều khoản khóa)</strong> ở khung bên phải trước khi chuyển duyệt.
          </p>
        </div>
      )}

      {/* Compact Stepper */}
      <Card>
        <CardContent className="pt-5">
          <WorkflowStepper contract={contract} compact />
        </CardContent>
      </Card>

      {/* Split View: Left (Locked Clauses + Data + A4) vs Right (Exceptions + Version Diff) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* LEFT PANE */}
        <div className="space-y-4 xl:col-span-6">
          <Tabs.Root defaultValue="clauses" className="space-y-3">
            <Tabs.List className="inline-flex rounded-lg border border-line bg-surface p-1">
              <Tabs.Trigger
                value="clauses"
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                Dữ liệu & Điều khoản khóa cứng
              </Tabs.Trigger>
              <Tabs.Trigger
                value="a4"
                className="rounded-md px-3 py-1.5 text-xs font-semibold text-ink-secondary data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
              >
                Xem trước văn bản A4
              </Tabs.Trigger>
            </Tabs.List>

            <Tabs.Content value="clauses" className="space-y-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle>Tóm tắt dữ liệu tài chính & pháp lý</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
                  <InfoRow label="Đơn vị chủ trì" value={contract.unitName} />
                  <InfoRow label="Người tạo hồ sơ" value={contract.creatorName} />
                  <InfoRow label="Tổng giá trị" value={formatCurrencyVnd(contract.valueVnd)} strong tabular />
                  <InfoRow label="Phân cấp phê duyệt" value={contract.approvalLevelLabel} />
                  <InfoRow
                    label="Thời hạn thực hiện"
                    value={`${formatDateVi(contract.startDate)} → ${formatDateVi(contract.endDate)}`}
                    tabular
                  />
                  <InfoRow label="Đối tác (Bên B)" value={contract.partner.name} />
                  <InfoRow label="Mã số thuế đối tác" value={contract.partner.taxId} tabular />
                  <InfoRow label="Số tài khoản thụ hưởng" value={contract.partner.bankAccount} tabular />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    Điều khoản cố định ({contract.clauses.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  {contract.clauses.map((cl) => (
                    <div
                      key={cl.id}
                      className={
                        cl.modifiedFromStandard
                          ? 'rounded-lg border border-amber-400 bg-amber-50/70 p-3.5 text-xs space-y-2 dark:border-amber-700 dark:bg-amber-950/30'
                          : 'rounded-lg border border-line bg-subtle/40 p-3.5 text-xs space-y-1.5'
                      }
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-ink">
                          {cl.code}. {cl.title}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {cl.locked && (
                            <span className="inline-flex items-center gap-1 rounded bg-subtle px-2 py-0.5 text-[10px] font-medium text-ink-secondary">
                              <Lock className="h-2.5 w-2.5" /> Khóa chuẩn
                            </span>
                          )}
                          {cl.modifiedFromStandard && (
                            <span className="rounded bg-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-950">
                              Đã điều chỉnh theo ngoại lệ
                            </span>
                          )}
                        </div>
                      </div>
                      {cl.previousContent && (
                        <div className="rounded border border-red-200 bg-red-50/70 p-2 text-[11px] text-red-900 line-through dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                          Bản chuẩn gốc: {cl.previousContent}
                        </div>
                      )}
                      <p className="leading-relaxed text-ink">{cl.content}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </Tabs.Content>

            <Tabs.Content value="a4">
              <ContractA4Preview contract={contract} highlightChanges />
            </Tabs.Content>
          </Tabs.Root>
        </div>

        {/* RIGHT PANE: Exception Workflow + Version Diff */}
        <div className="space-y-5 xl:col-span-6">
          {/* Exception Requests Panel */}
          <Card className={pendingExceptions.length > 0 ? 'border-amber-300 dark:border-amber-800' : ''}>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-amber-600" />
                Luồng ngoại lệ điều khoản khóa ({contract.exceptionRequests.length})
                <HelpPopover title="Cách xử lý đề nghị ngoại lệ">
                  <p>
                    • <strong>Chấp nhận:</strong> Hệ thống tự động cập nhật nội dung điều khoản, tăng số phiên bản (VD:
                    v1.2 → v1.3) và đánh dấu màu vàng để Ban Giám hiệu thấy rõ phần thay đổi.
                  </p>
                  <p>
                    • <strong>Từ chối:</strong> Giữ nguyên 100% điều khoản chuẩn khóa cứng của mẫu.
                  </p>
                </HelpPopover>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {contract.exceptionRequests.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line p-4 text-center text-xs text-ink-muted">
                  Hồ sơ không phát sinh đề nghị ngoại lệ — giữ nguyên 100% điều khoản chuẩn hóa.
                </p>
              ) : (
                contract.exceptionRequests.map((exc) => {
                  const originalClause = contract.clauses.find((c) => c.id === exc.clauseId);
                  return (
                    <div key={exc.id} className="rounded-xl border border-line bg-subtle/30 p-4 text-xs space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-bold text-ink">
                            {exc.clauseCode}: {exc.clauseTitle}
                          </span>
                          <p className="text-[11px] text-ink-secondary">
                            Đề nghị bởi {exc.requestedBy} • {formatDateTimeVi(exc.requestedAt)}
                          </p>
                        </div>
                        <span
                          className={
                            exc.status === 'pending'
                              ? 'rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950 dark:text-amber-200'
                              : exc.status === 'accepted'
                                ? 'rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200'
                                : 'rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }
                        >
                          {exc.status === 'pending'
                            ? 'Chờ quyết định'
                            : exc.status === 'accepted'
                              ? 'Đã chấp nhận (tạo phiên bản)'
                              : 'Đã từ chối (giữ nguyên)'}
                        </span>
                      </div>

                      <div className="rounded-lg border border-line bg-surface p-3 space-y-1">
                        <p className="font-semibold text-ink">Lý do đề nghị ngoại lệ:</p>
                        <p className="text-ink-secondary leading-relaxed">{exc.reason}</p>
                      </div>

                      {/* Side-by-side clause comparison */}
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        <div className="rounded-lg border border-line bg-surface p-3 space-y-1">
                          <p className="text-[11px] font-semibold text-ink-secondary">Điều khoản chuẩn khóa cứng</p>
                          <p className="leading-relaxed text-ink">
                            {originalClause?.previousContent ?? originalClause?.content}
                          </p>
                        </div>
                        <div className="rounded-lg border border-amber-300 bg-amber-50/50 p-3 space-y-1 dark:border-amber-800 dark:bg-amber-950/30">
                          <p className="text-[11px] font-semibold text-amber-900 dark:text-amber-300">
                            Nội dung đề xuất thay thế
                          </p>
                          <p className="leading-relaxed text-ink">{exc.proposedContent}</p>
                        </div>
                      </div>

                      {exc.status === 'pending' && canTakeReviewAction ? (
                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setExcModal({
                                exceptionId: exc.id,
                                clauseCode: exc.clauseCode,
                                decision: 'rejected',
                              })
                            }
                          >
                            <XCircle className="h-3.5 w-3.5 text-red-600" />
                            Từ chối (Giữ nguyên)
                          </Button>
                          <Button
                            size="sm"
                            variant="success"
                            onClick={() =>
                              setExcModal({
                                exceptionId: exc.id,
                                clauseCode: exc.clauseCode,
                                decision: 'accepted',
                              })
                            }
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Chấp nhận & Tạo phiên bản mới
                          </Button>
                        </div>
                      ) : exc.resolutionNote ? (
                        <p className="rounded bg-subtle px-3 py-2 text-[11px] text-ink-secondary">
                          <strong>Kết luận của {exc.resolvedBy}:</strong> {exc.resolutionNote}
                        </p>
                      ) : null}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {/* Version Diff History */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2">
                <GitCompare className="h-4 w-4 text-primary" />
                Lịch sử phiên bản & Thay đổi ({contract.versions.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[...contract.versions].reverse().map((v, idx) => (
                <div key={`${v.version}-${idx}`} className="rounded-lg border border-line p-3.5 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-primary-subtle px-2 py-0.5 font-bold text-primary tabular-nums">
                        {v.version}
                      </span>
                      <span className="font-semibold text-ink">{v.authorName}</span>
                      <span className="text-ink-muted">({v.authorRole})</span>
                    </div>
                    <span className="text-[11px] text-ink-muted tabular-nums">{formatDateTimeVi(v.createdAt)}</span>
                  </div>
                  <p className="text-ink-secondary">{v.summary}</p>
                  {v.changes.length > 0 && (
                    <div className="space-y-1.5 rounded-lg bg-subtle/60 p-2.5">
                      {v.changes.map((c, i) => (
                        <div key={i} className="grid grid-cols-1 gap-1 sm:grid-cols-3 text-[11px]">
                          <span className="font-semibold text-ink">{c.field}</span>
                          <span className="rounded bg-red-50 px-1.5 py-0.5 text-red-800 line-through dark:bg-red-950/50 dark:text-red-300">
                            {c.before}
                          </span>
                          <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                            {c.after}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation Modals */}
      <ConfirmModal
        open={modalMode === 'return'}
        onOpenChange={(o) => !o && setModalMode(null)}
        title="Trả lại hồ sơ yêu cầu chỉnh sửa"
        description={`Hồ sơ ${contract.code} sẽ chuyển về trạng thái "Cần chỉnh sửa" và gửi thông báo ngay tới ${contract.creatorName}.`}
        confirmLabel="Xác nhận trả lại hồ sơ"
        confirmVariant="danger"
        requireReason
        reasonLabel="Lý do trả lại & yêu cầu bổ sung (Bắt buộc)"
        reasonPlaceholder="Nêu rõ điều khoản, chứng từ hoặc dữ liệu đơn vị cần điều chỉnh..."
        onConfirm={(reason) => {
          transitionContractStatus(contract.id, 'needs_revision', reason);
          pushToast({ title: 'Đã trả lại hồ sơ cho đơn vị chỉnh sửa', variant: 'warning' });
          navigate('/review/queue');
        }}
      />

      <ConfirmModal
        open={modalMode === 'forward'}
        onOpenChange={(o) => !o && setModalMode(null)}
        title="Xác nhận hoàn tất thẩm định & Chuyển duyệt"
        description={`Hồ sơ ${contract.code} sẽ được chuyển trình ${contract.approverName} (${contract.approvalLevelLabel}).`}
        confirmLabel="Chuyển phê duyệt"
        confirmVariant="success"
        requireReason
        reasonLabel="Nhận xét thẩm định Pháp lý / Kế hoạch - Tài chính"
        defaultReason="Hồ sơ đầy đủ căn cứ pháp lý, phù hợp quy chế tài chính nội bộ, đủ điều kiện trình phê duyệt."
        onConfirm={(reason) => {
          transitionContractStatus(contract.id, 'pending_approval', reason);
          pushToast({ title: 'Đã chuyển hồ sơ sang hàng đợi Phê duyệt', variant: 'success' });
          navigate('/review/queue');
        }}
      />

      <ConfirmModal
        open={Boolean(excModal)}
        onOpenChange={(o) => !o && setExcModal(null)}
        title={
          excModal?.decision === 'accepted'
            ? `Chấp nhận ngoại lệ ${excModal.clauseCode} & Tạo phiên bản mới?`
            : `Từ chối ngoại lệ ${excModal?.clauseCode} & Giữ nguyên điều khoản chuẩn?`
        }
        description={
          excModal?.decision === 'accepted'
            ? 'Nội dung đề xuất sẽ thay thế điều khoản cố định trong phiên bản mới và được đánh dấu nổi bật khi trình Ban Giám hiệu.'
            : 'Hệ thống giữ nguyên nguyên văn điều khoản khóa cứng và lưu vết kết luận từ chối.'
        }
        confirmLabel={excModal?.decision === 'accepted' ? 'Chấp nhận & Tạo phiên bản mới' : 'Từ chối ngoại lệ'}
        confirmVariant={excModal?.decision === 'accepted' ? 'success' : 'danger'}
        requireReason
        reasonLabel="Căn cứ pháp lý / Ghi chú quyết định"
        defaultReason={
          excModal?.decision === 'accepted'
            ? 'Chấp thuận bổ sung cơ chế ân hạn có chứng từ xác nhận của hãng sản xuất, không làm tăng rủi ro tài chính.'
            : 'Giữ nguyên điều khoản chuẩn của Trường theo quy định đấu thầu và quản lý tài sản công.'
        }
        onConfirm={(note) => {
          if (!excModal) return;
          resolveExceptionRequest(contract.id, excModal.exceptionId, excModal.decision, note);
        }}
      />
    </div>
  );
}

function InfoRow({
  label,
  value,
  strong,
  tabular,
}: {
  label: string;
  value: string;
  strong?: boolean;
  tabular?: boolean;
}) {
  return (
    <div className="rounded-lg border border-line bg-subtle/30 px-3 py-2">
      <p className="text-[11px] text-ink-muted">{label}</p>
      <p className={`mt-0.5 text-xs ${strong ? 'font-bold text-primary' : 'font-medium text-ink'} ${tabular ? 'tabular-nums' : ''}`}>
        {value}
      </p>
    </div>
  );
}
