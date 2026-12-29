import { useState } from "react";

import {
  useParams,
  useNavigate,
  Link,
} from "react-router-dom";

import {
  useManager,
} from "../../context/ManagerContext";

import {
  activeVersion,
  type ManagedTemplate,
  type TemplateField,
  type StandardClause,
} from "../../types/manager";

import {
  ManagerPage,
} from "../../components/manager/ManagerUI";

import Card from "../../components/ui/Card";
import DataTable from "../../components/ui/DataTable";
import Button from "../../components/ui/Button";

import {
  EmptyState,
} from "../../components/ui/States";

function ConfigForm({
  template,
}: {
  template: ManagedTemplate;
}) {
  const { clauses, publish } = useManager();

  const navigate = useNavigate();

  const current = activeVersion(template);

  const [fields, setFields] = useState(
    current.fields.map((f) => ({ ...f }))
  );

  const [fixed, setFixed] = useState(
    current.fixedClauses.map((c) => c.id)
  );

  const [note, setNote] = useState("");

  const [error, setError] = useState("");

  const available = [
    ...new Map(
      [
        ...current.fixedClauses,
        ...clauses.filter(
          (c) => c.permission === "locked"
        ),
      ].map((c) => [c.id, c])
    ).values(),
  ];

  function change(
    id: string,
    patch: Partial<TemplateField>
  ) {
    setFields((old) =>
      old.map((f) =>
        f.id === id
          ? { ...f, ...patch }
          : f
      )
    );
  }

  function submit() {
    const snapshots: StandardClause[] =
      available.filter((c) =>
        fixed.includes(c.id)
      );

    if (
      !publish(
        template.id,
        fields,
        snapshots,
        note
      )
    ) {
      setError(
        "Cần ít nhất một trường, tên trường không trùng, quy tắc và ghi chú đầy đủ."
      );

      return;
    }

    navigate(
      "/manager/versions/" +
        encodeURIComponent(template.id)
    );
  }

  return (
    <ManagerPage
      title={"Cấu hình mẫu: " + template.name}
      back="/manager/templates"
      label="Quay lại danh sách mẫu"
      actions={
        <span>
          {template.id} · {current.number}
        </span>
      }
    >
      <form
        className="mg-form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        <Card
          variant="shared"
          title="1. Cấu hình trường dữ liệu, quy tắc kiểm tra và quyền nhập liệu"
        >
          <DataTable
            variant="shared"
            className="mg-config-table"
            headers={[
              "Tên trường dữ liệu",
              "Kiểu dữ liệu",
              "Quy tắc kiểm tra",
              "Quyền nhập liệu",
              "Bắt buộc",
              "Thao tác",
            ]}
          >
            {fields.map((f) => (
              <tr key={f.id}>
                <td>
                  <input
                    aria-label="Tên trường"
                    className="ui-input"
                    value={f.name}
                    onChange={(e) =>
                      change(f.id, {
                        name: e.target.value,
                      })
                    }
                    required
                  />
                </td>

                <td>
                  <select
                    aria-label="Kiểu dữ liệu"
                    className="ui-input"
                    value={f.type}
                    onChange={(e) =>
                      change(f.id, {
                        type: e.target
                          .value as TemplateField["type"],
                      })
                    }
                  >
                    <option value="text">
                      Chuỗi ký tự
                    </option>

                    <option value="number">
                      Số
                    </option>

                    <option value="date">
                      Ngày
                    </option>

                    <option value="email">
                      Email
                    </option>
                  </select>
                </td>

                <td>
                  <input
                    aria-label="Quy tắc kiểm tra"
                    className="ui-input"
                    value={f.rule}
                    onChange={(e) =>
                      change(f.id, {
                        rule: e.target.value,
                      })
                    }
                    required
                  />
                </td>

                <td>
                  <select
                    aria-label="Quyền nhập liệu"
                    className="ui-input"
                    value={f.owner}
                    onChange={(e) =>
                      change(f.id, {
                        owner: e.target
                          .value as TemplateField["owner"],
                      })
                    }
                  >
                    <option value="creator">
                      Người tạo hợp đồng
                    </option>

                    <option value="partner">
                      Đối tác bổ sung
                    </option>
                  </select>
                </td>

                <td>
                  <input
                    type="checkbox"
                    aria-label={
                      "Bắt buộc " + f.name
                    }
                    checked={f.required}
                    onChange={(e) =>
                      change(f.id, {
                        required: e.target.checked,
                      })
                    }
                  />
                </td>

                <td>
                  <Button
                    tone="secondary"
                    size="sm"
                    onClick={() =>
                      setFields((old) =>
                        old.filter(
                          (x) => x.id !== f.id
                        )
                      )
                    }
                  >
                    Xóa trường
                  </Button>
                </td>
              </tr>
            ))}
          </DataTable>

          <Button
            tone="secondary"
            onClick={() =>
              setFields((old) => [
                ...old,
                {
                  id: crypto.randomUUID(),
                  name: "",
                  type: "text",
                  rule: "",
                  owner: "creator",
                  required: false,
                },
              ])
            }
          >
            + Thêm trường dữ liệu
          </Button>
        </Card>

        <Card
          variant="shared"
          title="2. Cấu hình điều khoản cố định"
        >
          <p>
            Khóa chỉnh sửa khi soạn thảo.
            Thay đổi phải đi qua đề nghị
            ngoại lệ.
          </p>

          <div className="mg-check-grid">
            {available.map((c) => (
              <label
                className="mg-check-card"
                key={c.id}
              >
                <input
                  type="checkbox"
                  checked={fixed.includes(c.id)}
                  onChange={(e) =>
                    setFixed((old) =>
                      e.target.checked
                        ? [...old, c.id]
                        : old.filter(
                            (id) => id !== c.id
                          )
                    )
                  }
                />

                <span>
                  <strong>{c.name}</strong>

                  <small>{c.content}</small>
                </span>
              </label>
            ))}
          </div>
        </Card>

        <label>
          Ghi chú phát hành phiên bản mới

          <textarea
            className="ui-input ui-textarea"
            value={note}
            onChange={(e) =>
              setNote(e.target.value)
            }
            required
          />
        </label>

        <p className="mg-note">
          Lưu sẽ phát hành phiên bản mới,
          không ghi đè bản đã ban hành.
          Chỉ áp dụng cho hồ sơ tạo mới
          khi kết nối backend.
        </p>

        {error && (
          <p
            role="alert"
            className="mg-error"
          >
            {error}
          </p>
        )}

        <div className="ui-form-actions">
          <Link
            className="ui-button ui-button-secondary"
            to="/manager/templates"
          >
            Hủy
          </Link>

          <Button type="submit">
            Lưu cấu hình mẫu
          </Button>
        </div>
      </form>
    </ManagerPage>
  );
}

export default function TemplateConfigPage() {
  const { id } = useParams();

  const { templates } = useManager();

  const template = templates.find(
    (t) => t.id === id
  );

  if (!template) {
    return (
      <ManagerPage
        title="Cấu hình mẫu"
        back="/manager/templates"
      >
        <EmptyState
          variant="shared"
          message="Không tìm thấy mẫu."
        />
      </ManagerPage>
    );
  }

  return (
    <ConfigForm
      key={
        template.id + template.activeVersion
      }
      template={template}
    />
  );
}