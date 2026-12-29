import { useState } from "react";

import {
  Link,
  useNavigate,
  useParams,
  useSearchParams,
} from "react-router-dom";

import {
  LockKeyhole,
  Save,
  Send,
  UserPlus,
  Gavel,
} from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import { DEPARTMENT, templates } from
  "../../mock/creatorData";

import {
  Toolbar,
  Panel,
  Tag,
  MissingContract,
} from "../../components/clm/CreatorUI";

import CreatorA4Preview from
  "../../components/clm/ContractA4Preview";

import {
  canEdit,
  contractPath,
  today,
} from "../../utils/creatorHelpers";

import type {
  CreatorContract,
  ContractStatus,
} from "../../types/creatorDemo";

import PartnerTemplatePage from "./PartnerTemplatePage";

function ContractEditor({
  initial,
}: {
  initial: CreatorContract;
}) {
  const { saveContract } = useCreatorDemo();

  const navigate = useNavigate();

  const [form, setForm] = useState(initial);
  const [error, setError] = useState("");

  const template = templates.find(
    (item) => item.id === form.templateId
  );

  function updateField(
    key: keyof CreatorContract,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function handleAction(
    action: "save" | "invite" | "exception" | "submit"
  ) {
    setError("");

    if (!form.title.trim()) {
      return setError("Vui lòng nhập tên hợp đồng.");
    }

    if (form.start && form.end && form.end < form.start) {
      return setError(
        "Ngày hết hạn không được trước ngày hiệu lực."
      );
    }

    if (form.value && Number(form.value) < 0) {
      return setError("Giá trị hợp đồng không được âm.");
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      return setError("Email không hợp lệ.");
    }

    if (
      action === "submit" &&
      (
        !form.partner.trim() ||
        !form.scope.trim() ||
        !form.start ||
        !form.end
      )
    ) {
      return setError(
        "Vui lòng điền đầy đủ thông tin hợp đồng trước khi gửi thẩm định."
      );
    }

    const status: ContractStatus =
      action === "submit"
        ? "Chờ thẩm định"
        : "Bản nháp";

    const id = saveContract(
      {
        ...form,
        status,
        deadline: form.end
          ? {
              title: form.deadline?.title || "Ngày hết hiệu lực",
              date: form.end,
            }
          : undefined,
      },
      action === "submit"
        ? "Gửi thẩm định"
        : "Lưu bản nháp"
    );

    const path = contractPath(id);

    if (action === "invite") {
      navigate(`${path}/invite`);
    } else if (action === "exception") {
      navigate(`/creator/exceptions?contract=${id}`);
    } else {
      navigate(path);
    }
  }

  return (
    <>
      <Toolbar
        backTo={
          form.id
            ? contractPath(form.id)
            : "/creator/templates"
        }
        backLabel="Quay lại"
      >
        <Tag>
          {form.templateId} · {form.status}
        </Tag>
      </Toolbar>

      <Panel
        title={`Soạn thảo hợp đồng: ${template?.name || "Hợp đồng"}`}
      >
        <div className="clm-editor">

          {/* Cột nhập thông tin */}
          <div className="clm-stack">
            <section className="clm-subpanel">
              <h2>1. Thông tin chung hợp đồng</h2>

              <div className="clm-form-grid">
                <label className="clm-span">
                  Tên hợp đồng *
                  <input
                    value={form.title}
                    onChange={(e) =>
                      updateField("title", e.target.value)
                    }
                  />
                </label>

                <label>
                  Đơn vị đề xuất
                  <input value={form.department} readOnly />
                </label>

                <label>
                  Giá trị dự kiến (VNĐ)
                  <input
                    type="number"
                    min="0"
                    value={form.value}
                    onChange={(e) =>
                      updateField("value", e.target.value)
                    }
                  />
                </label>

                <label>
                  Ngày hiệu lực
                  <input
                    type="date"
                    value={form.start}
                    onChange={(e) =>
                      updateField("start", e.target.value)
                    }
                  />
                </label>

                <label>
                  Ngày hết hạn
                  <input
                    type="date"
                    min={form.start}
                    value={form.end}
                    onChange={(e) =>
                      updateField("end", e.target.value)
                    }
                  />
                </label>

                <label className="clm-span">
                  Nội dung công việc
                  <textarea
                    rows={3}
                    value={form.scope}
                    onChange={(e) =>
                      updateField("scope", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section className="clm-subpanel">
              <h2>2. Thông tin đối tác (Bên B)</h2>

              <div className="clm-form-grid">
                <label className="clm-span">
                  Họ tên / Tên tổ chức đối tác
                  <input
                    value={form.partner}
                    onChange={(e) =>
                      updateField("partner", e.target.value)
                    }
                  />
                </label>

                <label>
                  Email liên hệ
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      updateField("email", e.target.value)
                    }
                  />
                </label>

                <label>
                  {form.type === "Thỉnh giảng"
                    ? "Số tiết giảng dạy"
                    : "Khối lượng thực hiện"}

                  <input
                    value={form.quantity}
                    onChange={(e) =>
                      updateField("quantity", e.target.value)
                    }
                  />
                </label>
              </div>
            </section>

            <section className="clm-subpanel clm-info">
              <div className="clm-line">
                <h2>
                  <LockKeyhole size={16} />
                  {" "}3. Điều khoản cố định
                </h2>

                <Tag tone="gray">
                  Không được sửa trực tiếp
                </Tag>
              </div>

              <p>{template?.fixedClause}</p>

              <p>
                Nếu cần thay đổi, hãy sử dụng chức năng
                Đề nghị thay đổi điều khoản.
              </p>
            </section>
          </div>

          {/* Cột xem trước A4 */}
          <section>
            <div className="clm-line">
              <strong>
                Xem trước nội dung hợp đồng (Khổ A4)
              </strong>

              <span className="clm-muted">Bản nháp</span>
            </div>

            <div className="clm-preview">
              <CreatorA4Preview
                contract={form}
                template={template}
              />
            </div>
          </section>
        </div>

        {error && (
          <p className="clm-error" role="alert">{error}</p>
        )}

        <div className="clm-bottom-actions">
          <button
            className="clm-btn"
            onClick={() => handleAction("save")}
          >
            <Save size={16} />
            Lưu nháp
          </button>

          <button
            className="clm-btn"
            onClick={() => handleAction("invite")}
          >
            <UserPlus size={16} />
            Mời đối tác
          </button>

          <button
            className="clm-btn clm-outline-warning"
            onClick={() => handleAction("exception")}
          >
            <Gavel size={16} />
            Đề nghị thay đổi điều khoản
          </button>

          <button
            className="clm-btn clm-primary clm-push"
            onClick={() => handleAction("submit")}
          >
            <Send size={16} />
            Gửi thẩm định
          </button>
        </div>
      </Panel>
    </>
  );
}

export default function CreateContractPage() {
  const { id } = useParams();
  const [query] = useSearchParams();

  const { contracts } = useCreatorDemo();

  if (id) {
    const contract = contracts.find(
      (item) => item.id === id
    );

    if (!contract) {
      return <MissingContract />;
    }

    if (!canEdit(contract)) {
      return (
        <Panel title="Không thể chỉnh sửa hồ sơ">
          <p>
            Hồ sơ đang bị khóa, có xung đột phiên bản hoặc
            không còn trong trạng thái cho phép chỉnh sửa.
          </p>

          <Link
            className="clm-btn"
            to={contractPath(id)}
          >
            Quay lại chi tiết
          </Link>
        </Panel>
      );
    }

    if (contract.templateId === "PARTNER") {
      return <PartnerTemplatePage key={contract.id} />;
    }

    return (
      <ContractEditor
        key={contract.id}
        initial={contract}
      />
    );
  }

  const template = templates.find(
    (item) => item.id === query.get("template")
  );

  if (!template) {
    return (
      <Panel title="Chưa chọn mẫu hợp đồng">
        <Link
          className="clm-btn clm-primary"
          to="/creator/templates"
        >
          Chọn mẫu hợp đồng
        </Link>
      </Panel>
    );
  }

  const initial: CreatorContract = {
    id: "",
    templateId: template.id,
    title: "",
    type: template.type,
    department: DEPARTMENT,
    partner: "",
    email: "",
    value: "",
    quantity: "",
    scope: "",
    start: "",
    end: "",
    created: today(),
    status: "Bản nháp",
    locked: false,
    version: "v1.0",
    attachments: [],
    history: [],
  };

  return (
    <ContractEditor
      key={template.id}
      initial={initial}
    />
  );
}