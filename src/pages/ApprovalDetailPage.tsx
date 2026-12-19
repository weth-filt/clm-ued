import * as React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Scale,
  ShieldOff,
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

export function ApprovalDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contracts, currentUser, leadershipStatus, transitionContractStatus } = useClm();

  const contract = contracts.find((c) => c.id === id);
  const [decisionModal, setDecisionModal] = React.useState<null | 'approve' | 'reject'>(null);

  if (!contract) {
    return (
      <EmptyState
        icon={AlertTriangle}
        title="Không tìm thấy hồ sơ trình phê duyệt"
        description="Vui lòng quay lại hàng đợi chờ duyệt để chọn hồ sơ khác."
        action={
          <Button variant="outline" onClick={() => navigate('/approvals')}>
            Về Hàng đợi phê duyệt
          </Button>
        }
      />
    );
  }

  const isSelfCreated = contract.creatorId === currentUser.id;
  const bothLeadersAbsent =
    !leadershipStatus.principalAvailable && !leadershipStatus.vicePrincipalAvailable;
  const principalAbsentSelf =
    !leadershipStatus.principalAvailable &&
    leadershipStatus.vicePrincipalAvailable &&
    currentUser.id === leadershipStatus.principalStaffId;
  const viceSigningOnBehalf =
    !leadershipStatus.principalAvailable &&
    leadershipStatus.vicePrincipalAvailable &&
    currentUser.id !== leadershipStatus.principalStaffId;

  const canApprove =
    contract.status === 'pending_approval' &&
    !isSelfCreated &&
    !bothLeadersAbsent &&
    !principalAbsentSelf;

  return (
    <div className="space-y-5">
      {/* Header & Decision Bar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => navigate('/approvals')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Về Hàng đợi phê duyệt
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold tracking-tight text-ink tabular-nums sm:text-2xl">
              {contract.code}
            </h1>
            <StatusBadge status={contract.status} />
            <PriorityBadge priority={contract.priority} />
            <HelpPopover title="Quy tắc thẩm quyền & Ủy quyền ký thay" align="start">
              <p>
                • Nếu Hiệu trưởng vắng mặt, hệ thống tự động mở quyền cho <strong>Phó Hiệu trưởng</strong> ký duyệt thay
                và ghi dấu ủy quyền vào Audit Log.
              </p>
              <p>
                • Nếu cả Hiệu trưởng và Phó Hiệu trưởng cùng vắng mặt, nút phê duyệt sẽ tạm khóa và hồ sơ giữ nguyên ở
                trạng thái <strong>Đang chờ phê duyệt</strong>.
              </p>
              <p>• Người khởi tạo hợp đồng không được phép tự phê duyệt hồ sơ do chính mình tạo.</p>
            </HelpPopover>
          </div>
          <p className="text-sm text-ink-secondary">{contract.title}</p>
        </div>

        {contract.status === 'pending_approval' && (
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="danger"
              disabled={!canApprove}
              onClick={() => setDecisionModal('reject')}
            >
              <XCircle className="h-4 w-4" />
              Từ chối phê duyệt
            </Button>
            <Button
              variant="success"
              disabled={!canApprove}
              onClick={() => setDecisionModal('approve')}
            >
              <CheckCircle2 className="h-4 w-4" />
              Phê duyệt hợp đồng
            </Button>
          </div>
        )}
      </div>

      {/* Leadership Absence Banners */}
      {bothLeadersAbsent && contract.status === 'pending_approval' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border-2 border-amber-500 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="space-y-1">
            <p className="font-bold">
              Cả Hiệu trưởng và Phó Hiệu trưởng đều đang vắng mặt — Hồ sơ giữ nguyên trạng thái Đang chờ phê duyệt
            </p>
            <p className="leading-relaxed">
              Theo quy tắc điều hành của Trường, khi cả Hiệu trưởng ({leadershipStatus.principalName}) và Phó Hiệu
              trưởng ({leadershipStatus.vicePrincipalName}) cùng vắng mặt, hợp đồng <strong>{contract.code}</strong> sẽ
              tiếp tục giữ ở trạng thái <strong>Đang chờ phê duyệt</strong> cho đến khi có lãnh đạo trở lại công tác.
            </p>
          </div>
        </div>
      )}

      {principalAbsentSelf && contract.status === 'pending_approval' && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-400 bg-amber-50 p-4 text-xs text-amber-950 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div className="space-y-1">
            <p className="font-bold">Tài khoản Hiệu trưởng đang ở chế độ Vắng mặt</p>
            <p className="leading-relaxed">
              Thẩm quyền phê duyệt đã được hệ thống chuyển sang <strong>{leadershipStatus.vicePrincipalName}</strong>{' '}
              ký thay trong thời gian Hiệu trưởng đi công tác.
            </p>
          </div>
        </div>
      )}

      {viceSigningOnBehalf && contract.status === 'pending_approval' && (
        <div className="flex items-start gap-3 rounded-xl border border-primary/40 bg-primary-subtle/50 p-4 text-xs text-ink">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div className="space-y-1">
            <p className="font-bold text-primary">
              Chế độ Ủy quyền Ký thay Hiệu trưởng vắng mặt đang kích hoạt
            </p>
            <p className="leading-relaxed text-ink-secondary">
              Do Hiệu trưởng ({leadershipStatus.principalName}) đang vắng mặt, <strong>{currentUser.fullName}</strong>{' '}
              được quyền ký phê duyệt hồ sơ này và hệ thống sẽ tự động đóng dấu ủy quyền vào Audit Log.
            </p>
          </div>
        </div>
      )}

      {/* Self-Approval Guardrail Banner */}
      {isSelfCreated && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border-2 border-red-400 bg-red-50 p-4 text-xs text-red-950 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200"
        >
          <ShieldOff className="mt-0.5 h-5 w-5 shrink-0 text-red-600 dark:text-red-400" />
          <div className="space-y-1">
            <p className="font-bold">
              Cơ chế kiểm soát xung đột lợi ích: Không cho phép tự phê duyệt hồ sơ do chính mình tạo
            </p>
            <p className="leading-relaxed">
              Hồ sơ <strong>{contract.code}</strong> được khởi tạo bởi <strong>{contract.creatorName}</strong> (trùng tài khoản hiện hành). Nút <em>Phê duyệt</em> và <em>Từ chối</em> đã bị hệ thống khóa tự động. Vui lòng chuyển Hiệu trưởng hoặc Phó Hiệu trưởng khác trong Ban Giám hiệu phê duyệt.
            </p>
          </div>
        </div>
      )}

      {/* Executive Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-ink-muted">Giá trị hợp đồng</p>
            <p className="mt-1 text-lg font-bold text-primary tabular-nums">
              {formatCurrencyVnd(contract.valueVnd)}
            </p>
            <p className="mt-1 text-[11px] italic text-ink-secondary">{contract.valueInWords}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-ink-muted">Ngưỡng phân cấp & Loại HĐ</p>
            <p className="mt-1 text-xs font-semibold text-ink">{contract.category}</p>
            <p className="mt-1 text-[11px] text-ink-secondary">{contract.approvalLevelLabel}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-ink-muted">Đơn vị đề xuất & Đối tác</p>
            <p className="mt-1 text-xs font-semibold text-ink">{contract.unitName}</p>
            <p className="mt-1 text-[11px] text-ink-secondary">{contract.partner.name}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-[11px] text-ink-muted">Thời hạn hiệu lực & Phiên bản</p>
            <p className="mt-1 text-xs font-semibold text-ink tabular-nums">
              {formatDateVi(contract.startDate)} → {formatDateVi(contract.endDate)}
            </p>
            <p className="mt-1 text-[11px] text-ink-secondary tabular-nums">
              Phiên bản trình duyệt: <strong>{contract.version}</strong>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reviewer Endorsement */}
      {contract.reviewNote && (
        <Card className="border-emerald-200 bg-emerald-50/40 dark:border-emerald-900 dark:bg-emerald-950/20">
          <CardContent className="flex items-start gap-3 p-4 text-xs">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <div className="space-y-1">
              <p className="font-semibold text-emerald-950 dark:text-emerald-200">
                Ý kiến thẩm định Pháp lý / Kế hoạch - Tài chính ({contract.reviewerName}):
              </p>
              <p className="leading-relaxed text-emerald-900 dark:text-emerald-300">{contract.reviewNote}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Timeline + A4 Preview */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-5">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Tiến trình xử lý</CardTitle>
            </CardHeader>
            <CardContent>
              <WorkflowStepper contract={contract} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Các phiên bản đã lập ({contract.versions.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-xs">
              {[...contract.versions].reverse().map((v, i) => (
                <div key={i} className="rounded-lg border border-line p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-primary tabular-nums">
                      {v.version} — {v.authorName}
                    </span>
                    <span className="text-[11px] text-ink-muted tabular-nums">
                      {formatDateTimeVi(v.createdAt)}
                    </span>
                  </div>
                  <p className="text-ink-secondary">{v.summary}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        <div className="xl:col-span-7">
          <ContractA4Preview contract={contract} highlightChanges />
        </div>
      </div>

      <ConfirmModal
        open={decisionModal === 'approve'}
        onOpenChange={(o) => !o && setDecisionModal(null)}
        title="Xác nhận Phê duyệt hợp đồng?"
        description={`Phê duyệt hồ sơ ${contract.code} (${formatCurrencyVnd(contract.valueVnd)}) để đơn vị tiến hành phát hành ký kết chính thức.`}
        confirmLabel="Xác nhận Phê duyệt"
        confirmVariant="success"
        requireReason
        reasonLabel="Ý kiến chỉ đạo / Ghi chú phê duyệt"
        defaultReason="Đồng ý phê duyệt nội dung hợp đồng theo kết quả thẩm định; giao đơn vị chủ trì tổ chức ký kết và thực hiện đúng tiến độ."
        onConfirm={(reason) => {
          transitionContractStatus(contract.id, 'approved', reason);
          navigate('/approvals');
        }}
      />

      <ConfirmModal
        open={decisionModal === 'reject'}
        onOpenChange={(o) => !o && setDecisionModal(null)}
        title="Xác nhận Từ chối phê duyệt hồ sơ?"
        description={`Hồ sơ ${contract.code} sẽ chuyển sang trạng thái "Từ chối" và dừng quy trình ký kết.`}
        confirmLabel="Xác nhận Từ chối"
        confirmVariant="danger"
        requireReason
        reasonLabel="Lý do từ chối phê duyệt (Bắt buộc)"
        reasonPlaceholder="Nhập rõ căn cứ hoặc chủ trương từ chối phê duyệt..."
        onConfirm={(reason) => {
          transitionContractStatus(contract.id, 'rejected', reason);
          navigate('/approvals');
        }}
      />
    </div>
  );
}
