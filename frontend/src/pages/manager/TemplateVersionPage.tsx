import { useState } from "react";

import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { useManager } from
  "../../context/ManagerContext";

import { managerDate } from
  "../../types/manager";

import {
  ManagerPage,
  EmptyRow,
} from "../../components/manager/ManagerUI";

import DataTable from "../../components/ui/DataTable";
import Button from "../../components/ui/Button";
import StatusBadge from "../../components/ui/StatusBadge";
import ConfirmModal from "../../components/ui/ConfirmModal";

export default function TemplateVersionPage() {
  const { id } = useParams();

  const navigate = useNavigate();

  const {
    templates,
    restore,
  } = useManager();

  const [selected, setSelected] = useState("");

  const template =
    templates.find((t) => t.id === id) ||
    (!id ? templates[0] : undefined);

  return (
    <ManagerPage
      title="Lịch sử phiên bản mẫu hợp đồng"
      actions={
        <Link to="/manager/templates">
          Quản lý mẫu
        </Link>
      }
    >
      <label className="mg-select-row">
        Chọn mẫu hợp đồng

        <select
          className="ui-input"
          value={template?.id ?? ""}
          onChange={(e) => {
            setSelected("");

            navigate(
              "/manager/versions/" +
              encodeURIComponent(e.target.value)
            );
          }}
        >
          <option value="" disabled>
            Chọn mẫu
          </option>

          {templates.map((item) => (
            <option
              key={item.id}
              value={item.id}
            >
              {item.id} · {item.name}
            </option>
          ))}
        </select>
      </label>

      <DataTable
        variant="shared"
        headers={[
          "Phiên bản",
          "Ngày ban hành",
          "Ghi chú thay đổi",
          "Trạng thái",
          "Thao tác",
        ]}
      >
        {template?.versions.map((version) => {
          const active =
            template.activeVersion === version.number;

          return (
            <tr key={version.number}>
              <td>
                {version.number}
                {active && " (Hiện hành)"}
              </td>

              <td>{managerDate(version.date)}</td>

              <td>{version.note}</td>

              <td>
                <StatusBadge
                  tone={active ? "green" : "blue"}
                >
                  {active
                    ? "Đang áp dụng"
                    : "Đã lưu trữ"}
                </StatusBadge>
              </td>

              <td>
                {active ? (
                  <Link
                    className="ui-button ui-button-secondary"
                    to={
                      "/manager/templates/" +
                      encodeURIComponent(template.id)
                    }
                  >
                    Cấu hình
                  </Link>
                ) : (
                  <Button
                    tone="warning"
                    onClick={() =>
                      setSelected(version.number)
                    }
                  >
                    Khôi phục bản này
                  </Button>
                )}
              </td>
            </tr>
          );
        })}

        {!template && (
          <EmptyRow count={5} />
        )}
      </DataTable>

      <ConfirmModal
        open={Boolean(selected && template)}
        title="Khôi phục phiên bản mẫu"
        message={`Khôi phục ${selected}? Chỉ áp dụng với hợp đồng tạo mới sau khi khôi phục, không thay đổi hồ sơ đã tạo.`}
        confirmText="Khôi phục"
        onClose={() => setSelected("")}
        onConfirm={() => {
          if (template) {
            restore(template.id, selected);
          }

          setSelected("");
        }}
      />
    </ManagerPage>
  );
}