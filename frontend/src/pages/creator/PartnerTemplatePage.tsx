import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Save, Send } from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import {
  CREATOR_NAME,
  DEPARTMENT,
} from "../../mock/creatorData";

import {
  Toolbar,
  Panel,
  Tag,
} from "../../components/clm/CreatorUI";

import {
  contractPath,
  today,
  validateFile,
  canEdit,
} from "../../utils/creatorHelpers";

import type {
  CreatorContract,
} from "../../types/creatorDemo";

export default function PartnerTemplatePage() {
  const { id } = useParams();

  const {
    contracts,
    saveContract,
    addRequest,
  } = useCreatorDemo();

  const existing = contracts.find(
    (item) => item.id === id
  );

  const navigate = useNavigate();

  const [title, setTitle] = useState(
    existing?.title || ""
  );

  const [partner, setPartner] = useState(
    existing?.partner || ""
  );

  const [reason, setReason] = useState(
    existing?.externalReason || ""
  );

  const [file, setFile] = useState<File>();

  const [error, setError] = useState("");

  if (id && (!existing || !canEdit(existing))) {
    return (
      <Panel title="Không thể chỉnh sửa hồ sơ">
        Hồ sơ không tồn tại hoặc không được phép chỉnh sửa.
      </Panel>
    );
  }

  function handleSave(send: boolean) {
    setError("");

    if (!title.trim()) {
      return setError("Vui lòng nhập tên hợp đồng.");
    }

    if (send && (!partner.trim() || !reason.trim())) {
      return setError("Vui lòng nhập đầy đủ thông tin bắt buộc.");
    }

    if (file || (send && !existing?.attachments.length)) {
      const fileError = validateFile(file);

      if (fileError) {
        return setError(fileError);
      }
    }

    const contract: CreatorContract = {
      id: existing?.id || "",
      templateId: "PARTNER",
      title,
      type: "Mẫu đối tác",
      department: DEPARTMENT,
      partner,
      email: "",
      value: "",
      quantity: "",
      scope: "",
      start: "",
      end: "",
      created: existing?.created || today(),
      status: send
        ? "Chờ thẩm định ngoại lệ"
        : "Bản nháp",
      locked: false,
      version: existing?.version || "v1.0",
      attachments: file
        ? [file.name]
        : existing?.attachments || [],
      history: existing?.history || [],
      externalReason: reason,
    };

    const newId = saveContract(
      contract,
      send
        ? "Gửi thẩm định ngoại lệ"
        : "Lưu nháp mẫu đối tác"
    );

    if (send) {
      addRequest({
        contractId: newId,
        clause: "Thẩm định dự thảo hợp đồng của đối tác",
        proposedBy: CREATOR_NAME,
        reason,
      });
    }

    navigate(contractPath(newId));
  }

  return (
    <>
      <Toolbar
        backTo="/creator/templates"
        backLabel="Quay lại chọn mẫu hợp đồng"
      >
        <Tag tone="yellow">
          Bắt buộc thẩm định ngoại lệ
        </Tag>
      </Toolbar>

      <Panel title="Đăng ký hồ sơ hợp đồng theo mẫu của đối tác">
        <div className="clm-alert clm-info">
          Mẫu hợp đồng do đối tác cung cấp sẽ được chuyển
          qua luồng Thẩm định ngoại lệ trước khi trình
          phê duyệt nội bộ.
        </div>

        <div className="clm-form-grid">
          <label>
            Tên hợp đồng *

            <input
              placeholder="Nhập tên hợp đồng theo dự thảo..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>

          <label>
            Tên đơn vị đối tác *

            <input
              placeholder="Công ty / Tổ chức đối tác..."
              value={partner}
              onChange={(e) => setPartner(e.target.value)}
            />
          </label>

          <label className="clm-span">
            Lý do không sử dụng 05 mẫu chuẩn của Nhà trường *

            <textarea
              rows={4}
              placeholder="Nêu lý do hoặc yêu cầu đặc thù của đối tác..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </label>

          <label className="clm-span">
            Tệp dự thảo hợp đồng (.PDF / .DOCX) *

            <input
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => {
                setFile(e.target.files?.[0]);
                setError("");
              }}
            />

            {existing?.attachments.length ? (
              <small>
                Tệp đã chọn: {existing.attachments.join(", ")}
              </small>
            ) : null}

            <small className="clm-muted">
              Dung lượng tối đa 20 MB.
              Bản demo chỉ lưu tên tệp.
            </small>
          </label>
        </div>

        {error && (
          <p className="clm-error" role="alert">{error}</p>
        )}

        <div className="clm-bottom-actions clm-end">
          <button
            className="clm-btn"
            onClick={() => handleSave(false)}
          >
            <Save size={16} />
            Lưu nháp
          </button>

          <button
            className="clm-btn clm-primary"
            onClick={() => handleSave(true)}
          >
            <Send size={16} />
            Gửi thẩm định ngoại lệ
          </button>
        </div>
      </Panel>
    </>
  );
}