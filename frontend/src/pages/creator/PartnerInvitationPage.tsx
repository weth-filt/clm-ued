import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useParams } from "react-router-dom";
import { Send, LockKeyhole } from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import {
  Toolbar,
  Panel,
  Tag,
  Dialog,
  MissingContract,
} from "../../components/clm/CreatorUI";

import {
  canEdit,
  contractPath,
} from "../../utils/creatorHelpers";

import type { CreatorContract } from "../../types/creatorDemo";

const options = [
  "Thông tin người đại diện pháp luật & chức vụ",
  "Mã số thuế, địa chỉ trụ sở & tài khoản ngân hàng",
  "Đề nghị thay đổi điều khoản (chỉ gửi kiến nghị)",
];

function InvitationForm({
  contract,
}: {
  contract: CreatorContract;
}) {
  const { saveContract } = useCreatorDemo();

  const [partner, setPartner] = useState(contract.partner);
  const [email, setEmail] = useState(contract.email);
  const [hours, setHours] = useState("72");
  const [fields, setFields] = useState(options);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const path = contractPath(contract.id);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (!partner.trim()) {
      return setError("Vui lòng nhập tên đối tác.");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return setError("Email nhận liên kết không hợp lệ.");
    }

    if (!fields.length) {
      return setError("Chọn ít nhất một nhóm thông tin.");
    }

    if (!canEdit(contract)) {
      return setError("Hồ sơ không cho phép gửi lời mời.");
    }

    setError("");

    saveContract(
      {
        ...contract,
        partner,
        email,
        locked: true,
        invitation: {
          email,
          fields,
          expiresAt: new Date(
            Date.now() + Number(hours) * 3600000
          ).toISOString(),
        },
      },
      "Ghi nhận lời mời đối tác (demo)"
    );

    setSuccess(true);
  }

  if (!canEdit(contract) && !success) {
    return (
      <Panel title="Không thể gửi lời mời">
        <p>Hồ sơ không còn ở trạng thái cho phép chỉnh sửa.</p>
        <Link className="clm-btn" to={path}>
          Quay lại chi tiết
        </Link>
      </Panel>
    );
  }

  return (
    <>
      <Toolbar
        backTo={path}
        backLabel="Quay lại chi tiết hợp đồng"
      >
        <Tag>{contract.id}</Tag>
      </Toolbar>

      <Panel title="Mời đối tác bổ sung thông tin hợp đồng">
        <form onSubmit={handleSubmit} noValidate>
          <div className="clm-form-grid">
            <label>
              Tên tổ chức / Cá nhân đối tác *
              <input
                value={partner}
                onChange={(e) => setPartner(e.target.value)}
              />
            </label>

            <label>
              Email nhận liên kết xác thực *
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Thời hạn hiệu lực liên kết

              <select
                value={hours}
                onChange={(e) => setHours(e.target.value)}
              >
                <option value="24">24 giờ kể từ lúc gửi</option>
                <option value="48">48 giờ kể từ lúc gửi</option>
                <option value="72">72 giờ kể từ lúc gửi</option>
                <option value="168">7 ngày kể từ lúc gửi</option>
              </select>
            </label>

            <label>
              Phương thức xác thực đối tác

              <input
                value="Mã truy cập hợp đồng + OTP qua Email"
                readOnly
              />
            </label>
          </div>

          <fieldset className="clm-fieldset">
            <legend>
              Phạm vi trường thông tin cho phép đối tác nhập
            </legend>

            <div className="clm-check-grid">
              {options.map((option) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    checked={fields.includes(option)}
                    onChange={(e) =>
                      setFields((previous) =>
                        e.target.checked
                          ? [...previous, option]
                          : previous.filter(
                              (item) => item !== option
                            )
                      )
                    }
                  />

                  {option}
                </label>
              ))}

              <label>
                <input type="checkbox" disabled />

                <LockKeyhole size={14} />

                Điều khoản cố định của Nhà trường
                (không được phép sửa)
              </label>
            </div>
          </fieldset>

          {error && (
            <p className="clm-error" role="alert">{error}</p>
          )}

          <div className="clm-bottom-actions clm-end">
            <Link className="clm-btn" to={path}>
              Hủy bỏ
            </Link>

            <button
              type="submit"
              className="clm-btn clm-primary"
              disabled={success}
            >
              <Send size={16} />
              Gửi lời mời đối tác
            </button>
          </div>
        </form>
      </Panel>

      {success && (
        <Dialog
          title="Đã ghi nhận lời mời"
          onClose={() => setSuccess(false)}
        >
          <div className="clm-alert clm-success">
            Hồ sơ đã được tạm khóa trong bản xem thử.
          </div>

          <p>
            Địa chỉ nhận lời mời: {email}
          </p>

          <p>
            Email và OTP chưa được gửi thật vì chưa kết nối Backend.
          </p>

          <Link
            className="clm-btn clm-primary"
            to={path}
          >
            Về chi tiết hợp đồng
          </Link>
        </Dialog>
      )}
    </>
  );
}

export default function PartnerInvitationPage() {
  const { id } = useParams();
  const { contracts } = useCreatorDemo();

  const contract = contracts.find(
    (item) => item.id === id
  );

  if (!contract) {
    return <MissingContract />;
  }

  return (
    <InvitationForm
      key={contract.id}
      contract={contract}
    />
  );
}