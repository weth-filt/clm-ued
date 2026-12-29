import { useState } from "react";
import type { FormEvent } from "react";

import { Link, useSearchParams } from "react-router-dom";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import {
  Toolbar,
  Panel,
  Table,
  Status,
  Dialog,
  Empty,
} from "../../components/clm/CreatorUI";

import { CREATOR_NAME } from "../../mock/creatorData";

import {
  canEdit,
  contractPath,
} from "../../utils/creatorHelpers";

import type { ClauseRequest } from "../../types/creatorDemo";

export default function CreatorExceptionPage() {
  const { contracts, requests, addRequest } =
    useCreatorDemo();

  const [query] = useSearchParams();

  const [view, setView] =
    useState<"list" | "loading" | "empty">("list");

  const [selected, setSelected] =
    useState<ClauseRequest | null>(null);

  const [creating, setCreating] =
    useState(Boolean(query.get("contract")));

  const [contractId, setContractId] =
    useState(query.get("contract") || "");

  const [clause, setClause] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  const editable = contracts.filter(canEdit);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();

    if (
      !editable.some((item) => item.id === contractId) ||
      !clause.trim() ||
      !reason.trim()
    ) {
      return setError("Vui lòng điền đầy đủ thông tin.");
    }

    addRequest({
      contractId,
      clause,
      reason,
      proposedBy: CREATOR_NAME,
    });

    setCreating(false);
    setView("list");
    setClause("");
    setReason("");
    setError("");
  }

  return (
    <>
      <Toolbar>
        <button
          className={`clm-btn ${
            view === "list" ? "clm-primary" : ""
          }`}
          onClick={() => setView("list")}
        >
          Danh sách hiện có
        </button>

        <button
          className={`clm-btn ${
            view === "loading" ? "clm-primary" : ""
          }`}
          onClick={() => setView("loading")}
        >
          Trạng thái đang tải
        </button>

        <button
          className={`clm-btn ${
            view === "empty" ? "clm-primary" : ""
          }`}
          onClick={() => setView("empty")}
        >
          Không có dữ liệu
        </button>

        <button
          className="clm-btn clm-primary"
          onClick={() => setCreating(true)}
        >
          + Tạo yêu cầu
        </button>
      </Toolbar>

      <Panel title="Theo dõi yêu cầu thay đổi điều khoản">
        {view === "loading" ? (
          <div className="clm-empty">
            <span className="clm-spinner" />
            Đang tải dữ liệu (mô phỏng)...
          </div>
        ) : view === "empty" || !requests.length ? (
          <Empty message="Không có yêu cầu thay đổi điều khoản." />
        ) : (
          <Table
            headers={[
              "Mã hợp đồng",
              "Điều khoản đề nghị",
              "Bên đề nghị",
              "Ngày gửi",
              "Trạng thái thẩm định",
              "Thao tác",
            ]}
          >
            {requests.map((item) => (
              <tr key={item.id}>
                <td>
                  <Link
                    to={contractPath(item.contractId)}
                    className="clm-text-link"
                  >
                    {item.contractId}
                  </Link>
                </td>

                <td>{item.clause}</td>
                <td>{item.proposedBy}</td>
                <td>{item.date}</td>

                <td>
                  <Status status={item.status} />
                </td>

                <td>
                  <button
                    className="clm-btn"
                    onClick={() => setSelected(item)}
                  >
                    Xem chi tiết
                  </button>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Panel>

      {selected && (
        <Dialog
          title="Chi tiết yêu cầu thay đổi điều khoản"
          onClose={() => setSelected(null)}
        >
          <p>Mã hợp đồng: {selected.contractId}</p>
          <p>Điều khoản: {selected.clause}</p>
          <p>Bên đề nghị: {selected.proposedBy}</p>
          <p>Lý do: {selected.reason}</p>

          <Status status={selected.status} />
        </Dialog>
      )}

      {creating && (
        <Dialog
          title="Đề nghị thay đổi điều khoản"
          onClose={() => setCreating(false)}
        >
          <form onSubmit={handleSubmit}>
            <div className="clm-form-grid">
              <label className="clm-span">
                Hợp đồng

                <select
                  value={contractId}
                  onChange={(e) =>
                    setContractId(e.target.value)
                  }
                  required
                >
                  <option value="">Chọn hợp đồng</option>

                  {editable.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.id} – {item.title}
                    </option>
                  ))}
                </select>
              </label>

              <label className="clm-span">
                Điều khoản và nội dung đề nghị

                <textarea
                  rows={3}
                  value={clause}
                  onChange={(e) => setClause(e.target.value)}
                  required
                />
              </label>

              <label className="clm-span">
                Lý do thay đổi

                <textarea
                  rows={3}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  required
                />
              </label>
            </div>

            {error && (
              <p className="clm-error">{error}</p>
            )}

            <div className="clm-bottom-actions clm-end">
              <button className="clm-btn clm-primary">
                Gửi thẩm định ngoại lệ
              </button>
            </div>
          </form>
        </Dialog>
      )}
    </>
  );
}