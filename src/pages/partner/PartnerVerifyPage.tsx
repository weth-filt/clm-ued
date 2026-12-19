import * as React from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Clock, KeyRound, ShieldCheck, Sparkles } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { formatDateTimeVi } from '@/utils/format';

export function PartnerVerifyPage() {
  const { contracts, pushToast } = useClm();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const invitedContracts = React.useMemo(
    () => contracts.filter((c) => Boolean(c.partnerInvite)),
    [contracts],
  );

  const initialToken = searchParams.get('token') ?? invitedContracts[0]?.partnerInvite?.token ?? 'UED-INV-2026-021';
  const [token, setToken] = React.useState(initialToken);
  const [otp, setOtp] = React.useState('');
  const [error, setError] = React.useState<string | undefined>();

  const matchedContract = invitedContracts.find(
    (c) => c.partnerInvite?.token.toLowerCase() === token.trim().toLowerCase(),
  );

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    setError(undefined);

    if (!matchedContract || !matchedContract.partnerInvite) {
      setError('Mã liên kết mời không tồn tại hoặc đã hết hạn. Vui lòng kiểm tra lại email từ Trường ĐH Sư phạm.');
      return;
    }

    if (otp.trim() !== matchedContract.partnerInvite.otpCode) {
      setError(
        `Mã OTP chưa chính xác. (Trong chế độ kiểm thử nguyên mẫu, mã OTP của liên kết này là ${matchedContract.partnerInvite.otpCode}).`,
      );
      return;
    }

    pushToast({
      title: 'Xác thực OTP thành công',
      description: `Đang mở hồ sơ ${matchedContract.code} ở chế độ Đối tác.`,
      variant: 'success',
    });
    navigate(`/partner/contract/${matchedContract.partnerInvite.token}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="space-y-1.5 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-subtle text-primary">
          <KeyRound className="h-5 w-5" />
        </div>
        <div className="flex items-center justify-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Xác thực Liên kết mời & Mã OTP
          </h1>
          <HelpPopover title="Cách đăng nhập Cổng Đối tác">
            <p>
              Đối tác / Giảng viên thỉnh giảng không cần tài khoản nội bộ. Bạn chỉ cần nhập{' '}
              <strong>Mã liên kết mời (Token)</strong> và <strong>mã OTP 6 chữ số</strong> nhận qua email để điền các
              trường thông tin được cấp phép.
            </p>
          </HelpPopover>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Xác thực phiên làm việc</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-4">
            <FormField label="Mã liên kết mời (Token)" htmlFor="p-token" required>
              <Input
                id="p-token"
                value={token}
                onChange={(e) => {
                  setToken(e.target.value);
                  setError(undefined);
                }}
                placeholder="VD: UED-INV-2026-021"
                className="font-mono tabular-nums"
              />
            </FormField>

            {matchedContract?.partnerInvite && (
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs space-y-1.5 dark:border-indigo-900 dark:bg-indigo-950/30">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-indigo-950 dark:text-indigo-200">
                    Hồ sơ: {matchedContract.code} — {matchedContract.title}
                  </span>
                </div>
                <p className="flex items-center gap-1.5 text-indigo-800 dark:text-indigo-300 tabular-nums">
                  <Clock className="h-3.5 w-3.5" />
                  Hiệu lực liên kết đến: <strong>{formatDateTimeVi(matchedContract.partnerInvite.expiresAt)}</strong>
                </p>
              </div>
            )}

            <FormField
              label="Mã xác thực OTP (6 chữ số)"
              htmlFor="p-otp"
              required
              error={error}
              hint="Hỗ trợ dán (paste) trực tiếp từ email hoặc trình quản lý mật khẩu."
            >
              <Input
                id="p-otp"
                inputMode="numeric"
                maxLength={6}
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, ''));
                  setError(undefined);
                }}
                hasError={Boolean(error)}
                placeholder="Nhập 6 chữ số OTP..."
                className="h-11 text-center text-lg font-bold tracking-[0.35em] tabular-nums"
              />
            </FormField>

            <Button type="submit" size="lg" className="w-full">
              <ShieldCheck className="h-4 w-4" />
              Xác thực & Mở biểu mẫu hợp đồng
              <ArrowRight className="h-4 w-4" />
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Demo Helper Card for quick prototype testing */}
      <Card className="border-dashed bg-subtle/40">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-xs">
            <Sparkles className="h-4 w-4 text-primary" />
            Phiên mời đang mở (Dữ liệu kiểm thử nhanh cho nguyên mẫu)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 pt-0">
          {invitedContracts.map((c) => (
            <div
              key={c.id}
              className="flex flex-col justify-between gap-2 rounded-lg border border-line bg-surface p-3 text-xs sm:flex-row sm:items-center"
            >
              <div>
                <p className="font-semibold text-ink">
                  {c.code} • <span className="font-mono text-primary">{c.partnerInvite?.token}</span>
                </p>
                <p className="text-[11px] text-ink-secondary">
                  {c.partner.name} • OTP kiểm thử:{' '}
                  <strong className="font-mono text-ink tabular-nums">{c.partnerInvite?.otpCode}</strong>
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  if (!c.partnerInvite) return;
                  setToken(c.partnerInvite.token);
                  setOtp(c.partnerInvite.otpCode);
                  setError(undefined);
                }}
              >
                Điền tự động
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
