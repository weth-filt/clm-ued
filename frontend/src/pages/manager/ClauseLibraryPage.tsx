import { useState } from "react";
import { Plus } from "lucide-react";

import {
  useManager,
} from "../../context/ManagerContext";

import type {
  StandardClause,
} from "../../types/manager";

import {
  ManagerPage,
  EmptyRow,
  options,
  includesText,
} from "../../components/manager/ManagerUI";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";

const labels = {
  locked: "Cố định (Khóa sửa)",
  review: "Cần thẩm định nếu đổi",
};

const blank: StandardClause = {
  id: "",
  name: "",
  group: "",
  permission: "locked",
  content: "",
};

export default function ClauseLibraryPage() {
  const { clauses, saveClause } = useManager();

  const [filters, setFilters] = useState<
    Record<string, string>
  >({});

  const [draft, setDraft] =
    useState<StandardClause | null>(null);

  const [editing, setEditing] = useState(false);

  const [error, setError] = useState("");

  const rows = clauses.filter(
    (c) =>
      includesText(
        c.id + " " + c.name,
        filters.search
      ) &&
      (!filters.group ||
        c.group === filters.group) &&
      (!filters.permission ||
        c.permission === filters.permission)
  );

  const change = (
    patch: Partial<StandardClause>
  ) =>
    setDraft((old) =>
      old ? { ...old, ...patch } : null
    );

  return (
    <ManagerPage
      title="Thư viện điều khoản chuẩn & điều khoản cố định"
      actions={
        <Button
          onClick={() => {
            setDraft({ ...blank });
            setEditing(false);
            setError("");
          }}
        >
          <Plus size={17} />
          Thêm điều khoản mới
        </Button>
      }
    >
      <FilterBar
        title="Bộ lọc tra cứu điều khoản"
        fields={[
          {
            key: "search",
            label: "Tìm kiếm điều khoản",
            kind: "search",
            wide: true,
            placeholder:
              "Mã hoặc tên điều khoản...",
          },
          {
            key: "group",
            label: "Nhóm áp dụng",
            kind: "select",
            options: options(
              clauses.map((c) => c.group)
            ),
          },
          {
            key: "permission",
            label: "Quyền chỉnh sửa",
            kind: "select",
            options: [
              {
                value: "locked",
                label: labels.locked,
              },
              {
                value: "review",
                label: labels.review,
              },
            ],
          },
        ]}
        values={filters}
        onChange={(key, value) =>
          setFilters((old) => ({
            ...old,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
        totalCount={clauses.length}
        resultCount={rows.length}
        countLabel="điều khoản"
      />

      <DataTable
        variant="shared"
        headers={[
          "Mã điều khoản",
          "Tên điều khoản",
          "Nhóm áp dụng",
          "Quyền chỉnh sửa",
          "Thao tác",
        ]}
      >
        {rows.map((c) => (
          <tr key={c.id}>
            <td>{c.id}</td>

            <td>{c.name}</td>

            <td>{c.group}</td>

            <td>
              <StatusBadge
                tone={
                  c.permission === "locked"
                    ? "red"
                    : "yellow"
                }
              >
                {labels[c.permission]}
              </StatusBadge>
            </td>

            <td>
              <Button
                tone="secondary"
                onClick={() => {
                  setDraft({ ...c });
                  setEditing(true);
                  setError("");
                }}
              >
                Chỉnh sửa
              </Button>
            </td>
          </tr>
        ))}

        {!rows.length && <EmptyRow count={5} />}
      </DataTable>

      {draft && (
        <Modal
          title={
            editing
              ? "Cập nhật điều khoản chuẩn"
              : "Thêm điều khoản mới"
          }
          variant="shared"
          onClose={() => setDraft(null)}
        >
          <form
            className="mg-form"
            onSubmit={(e) => {
              e.preventDefault();

              if (!saveClause(draft, editing)) {
                setError(
                  "Mã đã tồn tại hoặc thông tin chưa đầy đủ."
                );

                return;
              }

              setDraft(null);
            }}
          >
            <label>
              Mã điều khoản

              <input
                className="ui-input"
                required
                readOnly={editing}
                value={draft.id}
                onChange={(e) =>
                  change({
                    id: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Tên điều khoản

              <input
                className="ui-input"
                required
                value={draft.name}
                onChange={(e) =>
                  change({
                    name: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Nhóm áp dụng

              <input
                className="ui-input"
                required
                value={draft.group}
                onChange={(e) =>
                  change({
                    group: e.target.value,
                  })
                }
              />
            </label>

            <label>
              Quyền chỉnh sửa

              <select
                className="ui-input"
                value={draft.permission}
                onChange={(e) =>
                  change({
                    permission: e.target
                      .value as StandardClause["permission"],
                  })
                }
              >
                <option value="locked">
                  {labels.locked}
                </option>

                <option value="review">
                  {labels.review}
                </option>
              </select>
            </label>

            <label>
              Nội dung chuẩn

              <textarea
                className="ui-input ui-textarea"
                required
                value={draft.content}
                onChange={(e) =>
                  change({
                    content: e.target.value,
                  })
                }
              />
            </label>

            <p className="mg-note">
              Thay đổi thư viện không tự ghi đè
              phiên bản mẫu đã phát hành hoặc
              nội dung hồ sơ đã tạo.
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
              <Button
                tone="secondary"
                onClick={() => setDraft(null)}
              >
                Hủy
              </Button>

              <Button type="submit">
                Lưu điều khoản
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </ManagerPage>
  );
}