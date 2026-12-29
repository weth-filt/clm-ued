import { useState } from "react";

import { Navigate, useNavigate } from "react-router-dom";

import { usePartner } from "../../context/PartnerContext";

import type { PartnerInfo, SharedContract } from "../../types/partner";

import {
  PartnerPage,
  ContractProgress,
  ReadOnlyDraft,
  partnerPath,
} from "../../components/partner/PartnerUI";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

import PartnerExceptionPage from "./PartnerExceptionPage";

const fields: {
  key: keyof PartnerInfo;
  label: string;
  numeric?: boolean;
}[] = [
  {
    key: "organization",
    label: "Tên tổ chức / Doanh nghiệp",
  },
  {
    key: "taxCode",
    label: "Mã số thuế",
    numeric: true,
  },
  {
    key: "bankAccount",
    label: "Số tài khoản ngân hàng",
    numeric: true,
  },
  {
    key: "representative",
    label: "Người đại diện ký kết và chức vụ",
  },
];

function ContractForm({ contract }: { contract: SharedContract }) {
  const { submitInfo } = usePartner();

  const navigate = useNavigate();

  const [info, setInfo] = useState({
    ...contract.info,
  });

  const [showRequest, setShowRequest] = useState(false);

  const [error, setError] = useState("");

  const editable = contract.status === "waiting";

  return (
    <PartnerPage
      title='Bổ sung thông tin & đề nghị thay đổi điều khoản'
      back={partnerPath(contract.id)}
      actions={<span>{contract.id}</span>}>
      <ContractProgress contract={contract} />

      <div className='pt-two-columns'>
        <Card variant='shared' title='Thông tin pháp lý Bên B'>
          <form
            className='pt-form'
            onSubmit={(e) => {
              e.preventDefault();

              if (!editable) return;

              const receipt = submitInfo(contract.id, info);

              if (!receipt) {
                setError(
                  "Thông tin chưa hợp lệ hoặc hồ sơ không còn được phép bổ sung.",
                );

                return;
              }

              navigate(partnerPath(contract.id) + "/success");
            }}>
            <div className='pt-info-grid'>
              {fields.map((f) => (
                <label key={f.key} className={f.numeric ? "" : "pt-wide"}>
                  {f.label}

                  <input
                    className='ui-input'
                    required={editable}
                    readOnly={!editable}
                    inputMode={f.numeric ? "numeric" : "text"}
                    value={info[f.key]}
                    onChange={(e) =>
                      setInfo((old) => ({
                        ...old,
                        [f.key]: e.target.value,
                      }))
                    }
                  />
                </label>
              ))}
            </div>

            {!editable && (
              <p className='pt-note'>
                Thông tin đã khóa chỉnh sửa ở bước hiện tại.
              </p>
            )}

            {error && (
              <p role='alert' className='pt-error'>
                {error}
              </p>
            )}

            <div className='pt-actions'>
              <Button type='submit' disabled={!editable}>
                Lưu &amp; Gửi thông tin bổ sung
              </Button>

              <Button
                tone='warning'
                disabled={contract.status === "approved"}
                onClick={() => setShowRequest(true)}>
                Đề nghị thay đổi điều khoản
              </Button>
            </div>
          </form>
        </Card>

        <Card variant='shared'>
          <ReadOnlyDraft contract={contract} />
        </Card>
      </div>

      {showRequest && (
        <PartnerExceptionPage
          contract={contract}
          onClose={() => setShowRequest(false)}
        />
      )}
    </PartnerPage>
  );
}

export default function PartnerContractPage() {
  const { contract } = usePartner();

  return contract ?
      <ContractForm key={contract.id} contract={contract} />
    : <Navigate to='/partner/verify' replace />;
}
