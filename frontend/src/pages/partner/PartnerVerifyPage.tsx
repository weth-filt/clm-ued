import { useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import { KeyRound } from "lucide-react";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

import { usePartner } from "../../context/PartnerContext";

export default function PartnerVerifyPage() {
  const { verify, access, demoMode } = usePartner();

  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");

  if (access === "active") {
    return <Navigate to='/partner/contracts' replace />;
  }

  return (
    <Card
      title='Xác thực truy cập hợp đồng'
      variant='shared'
      className='pt-auth'>
      <h2>Dành cho đối tác được mời</h2>

      <p>Sử dụng email, mã hợp đồng và mã OTP được UED cung cấp.</p>

      {!demoMode && <p role='alert'>Chưa kết nối dịch vụ xác thực OTP.</p>}

      <form
        className='pt-form'
        onSubmit={(e) => {
          e.preventDefault();

          const result = verify(email, code, otp);

          if (result === "ok") {
            navigate("/partner/contracts", {
              replace: true,
            });
          } else if (result === "unavailable") {
            navigate("/partner/access-status", {
              replace: true,
            });
          } else {
            setError(
              result === "disabled" ?
                "Dịch vụ OTP chưa được kết nối."
              : "Thông tin xác thực không hợp lệ.",
            );
          }
        }}>
        <label>
          Email đối tác
          <input
            className='ui-input'
            type='email'
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>

        <label>
          Mã hợp đồng được mời
          <input
            className='ui-input'
            required
            placeholder='HD-2026-0139'
            value={code}
            onChange={(e) => setCode(e.target.value)}
          />
        </label>

        <label>
          Mã xác thực truy cập (OTP)
          <input
            className='ui-input'
            type='password'
            inputMode='numeric'
            autoComplete='one-time-code'
            pattern='[0-9]{6}'
            maxLength={6}
            required
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
        </label>

        {error && (
          <p className='pt-error' role='alert'>
            {error}
          </p>
        )}

        <Button type='submit' disabled={!demoMode}>
          <KeyRound size={18} />
          Xác thực và truy cập
        </Button>
      </form>

      {demoMode && (
        <p className='pt-note'>
          Chế độ thử nghiệm · Chỉ sử dụng thông tin mẫu.
        </p>
      )}
    </Card>
  );
}
