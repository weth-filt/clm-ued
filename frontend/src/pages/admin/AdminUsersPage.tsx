import { Fragment, useEffect, useState, type FormEvent } from "react";

import type {
  AdminManagedAccount,
  AssignableRole,
} from "../../api/adminApi";
import { ADMIN_ROLE_LABELS, useAdmin } from "../../context/AdminContext";
import AdminPermissionModal from "./AdminPermissionModal";

export default function AdminUsersPage() {
  const {
    accounts,
    departments,
    categories,
    notice,
    clearNotice,
    createAccount,
    editAccount,
    toggleOrDeleteAccount,
  } = useAdmin();

  const [unitFilter, setUnitFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [permTarget, setPermTarget] = useState<AdminManagedAccount | null>(null);
  const [editTarget, setEditTarget] = useState<AdminManagedAccount | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [confirmTarget, setConfirmTarget] = useState<{
    account: AdminManagedAccount;
    action: "lock" | "unlock" | "delete";
  } | null>(null);

  useEffect(() => {
    function handleOutsideClick() {
      setOpenMenuId(null);
    }
    document.addEventListener("click", handleOutsideClick);
    return () => document.removeEventListener("click", handleOutsideClick);
  }, []);

  const filtered = accounts
    .filter((acc) => {
      const role = acc.assignment?.assignedRole ?? "unassigned";
      if (unitFilter && acc.unitId !== unitFilter) return false;
      if (roleFilter && role !== roleFilter) return false;
      if (statusFilter && acc.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const hay = [
          acc.fullName,
          acc.employeeCode,
          acc.username,
          acc.email,
          acc.unitName,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort(
      (a, b) =>
        a.unitName.localeCompare(b.unitName, "vi") ||
        a.fullName.localeCompare(b.fullName, "vi"),
    );

  const groupedUnits: string[] = [];
  for (const item of filtered) {
    if (!groupedUnits.includes(item.unitName)) {
      groupedUnits.push(item.unitName);
    }
  }

  let rowIndex = 0;

  return (
    <div>
      <div className='ad-section-banner'>Quản lý tài khoản Cán bộ &amp; Đối tác</div>

      {notice && (
        <div
          className={`ad-notice ${notice.type}`}
          role='status'
          onClick={clearNotice}>
          {notice.text}
        </div>
      )}

      <div className='ad-page-head'>
        <div>
          <h1>Quản lý tài khoản Cán bộ &amp; Đối tác</h1>
          <p>
            Danh sách cán bộ đồng bộ theo Đơn vị / Phòng / Khoa. Sử dụng{" "}
            <strong>Cấp quyền</strong> để gán vai trò CLM hoặc{" "}
            <strong>Tác vụ ▾</strong> để sửa, khóa, xóa tài khoản.
          </p>
        </div>

        <button
          type='button'
          className='ui-button ui-button-primary'
          onClick={() => setShowCreateModal(true)}>
          + Tạo tài khoản mới
        </button>
      </div>

      <section className='portal-filter'>
        <div className='portal-filter-heading'>
          <h3>Bộ lọc danh sách tài khoản</h3>
        </div>

        <div className='portal-filter-grid'>
          <label className='portal-filter-field'>
            <span>Đơn vị / Phòng / Khoa</span>
            <select
              value={unitFilter}
              onChange={(e) => setUnitFilter(e.target.value)}>
              <option value=''>Tất cả đơn vị</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
              <option value='external'>Đối tác bên ngoài</option>
            </select>
          </label>

          <label className='portal-filter-field portal-filter-wide'>
            <span>Tìm kiếm</span>
            <input
              type='text'
              placeholder='Họ tên, mã cán bộ, tên đăng nhập, email...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <label className='portal-filter-field'>
            <span>Vai trò hiện tại</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}>
              <option value=''>Tất cả vai trò</option>
              {(Object.keys(ADMIN_ROLE_LABELS) as AssignableRole[]).map((r) => (
                <option key={r} value={r}>
                  {ADMIN_ROLE_LABELS[r]}
                </option>
              ))}
            </select>
          </label>

          <label className='portal-filter-field'>
            <span>Trạng thái</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}>
              <option value=''>Tất cả trạng thái</option>
              <option value='active'>Hoạt động</option>
              <option value='locked'>Đã khóa</option>
            </select>
          </label>

          <div className='portal-filter-actions'>
            <button
              type='button'
              className='portal-reset-button'
              onClick={() => {
                setUnitFilter("");
                setRoleFilter("");
                setStatusFilter("");
                setSearch("");
              }}>
              Đặt lại
            </button>
          </div>
        </div>

        <div className='portal-filter-result'>
          Hiển thị <strong>{filtered.length}</strong> / {accounts.length} tài
          khoản
        </div>
      </section>

      <div className='ui-table-container' style={{ overflow: "visible" }}>
        <table className='ui-table'>
          <thead>
            <tr>
              <th>STT</th>
              <th>Mã CB / Mã TK</th>
              <th>Họ và tên</th>
              <th>Tên đăng nhập</th>
              <th>Vai trò hiện tại</th>
              <th>Trạng thái</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ?
              <tr>
                <td colSpan={7} className='ui-state'>
                  Không có tài khoản phù hợp với điều kiện lọc.
                </td>
              </tr>
            : groupedUnits.map((unitName) => {
                const unitAccounts = filtered.filter(
                  (a) => a.unitName === unitName,
                );
                return (
                  <Fragment key={unitName}>
                    <tr className='ad-group-row'>
                      <td colSpan={7}>
                        {unitName} ({unitAccounts.length} tài khoản)
                      </td>
                    </tr>

                    {unitAccounts.map((acc) => {
                      rowIndex += 1;
                      const isRoot = acc.id === "cb-admin-co";
                      const roleKey =
                        acc.assignment?.assignedRole ?? "unassigned";

                      return (
                        <tr key={acc.id}>
                          <td>{rowIndex}</td>
                          <td>
                            <strong>{acc.employeeCode}</strong>
                          </td>
                          <td>
                            <div>{acc.fullName}</div>
                            <small style={{ color: "#64748b" }}>
                              {acc.email}
                            </small>
                          </td>
                          <td>
                            <code>{acc.username}</code>
                          </td>
                          <td>
                            <span
                              className={`ui-badge ${
                                roleKey === "unassigned"
                                  ? "ui-badge-gray"
                                  : roleKey === "admin"
                                    ? "ui-badge-red"
                                    : "ui-badge-blue"
                              }`}>
                              {ADMIN_ROLE_LABELS[roleKey]}
                            </span>
                          </td>
                          <td>
                            <span
                              className={`ui-badge ${
                                acc.status === "locked"
                                  ? "ui-badge-red"
                                  : "ui-badge-green"
                              }`}>
                              {acc.status === "locked"
                                ? "Đã khóa"
                                : "Hoạt động"}
                            </span>
                          </td>
                          <td>
                            {isRoot ?
                              <span style={{ fontSize: 13, color: "#64748b" }}>
                                Tài khoản hệ thống
                              </span>
                            : <div
                                className='ad-row-actions'
                                onClick={(e) => e.stopPropagation()}>
                                <button
                                  type='button'
                                  className='ui-button ui-button-primary ui-button-sm'
                                  onClick={() => setPermTarget(acc)}>
                                  Cấp quyền
                                </button>

                                <span
                                  className='ad-action-divider'
                                  aria-hidden='true'
                                />

                                <div className='ad-dropdown-wrap'>
                                  <button
                                    type='button'
                                    className='ui-button ui-button-secondary ui-button-sm'
                                    aria-haspopup='menu'
                                    aria-expanded={openMenuId === acc.id}
                                    onClick={() =>
                                      setOpenMenuId((prev) =>
                                        prev === acc.id ? null : acc.id,
                                      )
                                    }>
                                    Tác vụ ▾
                                  </button>

                                  {openMenuId === acc.id && (
                                    <div
                                      className='ad-dropdown-menu'
                                      role='menu'>
                                      <button
                                        type='button'
                                        className='ad-dropdown-item'
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setEditTarget(acc);
                                        }}>
                                        Sửa thông tin
                                      </button>

                                      <button
                                        type='button'
                                        className='ad-dropdown-item'
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setConfirmTarget({
                                            account: acc,
                                            action:
                                              acc.status === "locked"
                                                ? "unlock"
                                                : "lock",
                                          });
                                        }}>
                                        {acc.status === "locked"
                                          ? "Mở khóa tài khoản"
                                          : "Khóa tài khoản"}
                                      </button>

                                      <hr
                                        style={{
                                          margin: "4px 0",
                                          border: 0,
                                          borderTop: "1px solid #e2e8f0",
                                        }}
                                      />

                                      <button
                                        type='button'
                                        className='ad-dropdown-item danger'
                                        onClick={() => {
                                          setOpenMenuId(null);
                                          setConfirmTarget({
                                            account: acc,
                                            action: "delete",
                                          });
                                        }}>
                                        Xóa tài khoản
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </div>
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </Fragment>
                );
              })}
          </tbody>
        </table>
      </div>

      {permTarget && (
        <AdminPermissionModal
          account={permTarget}
          onClose={() => setPermTarget(null)}
        />
      )}

      {(showCreateModal || editTarget) && (
        <AccountFormModal
          editing={editTarget}
          departments={departments}
          categories={categories}
          onClose={() => {
            setShowCreateModal(false);
            setEditTarget(null);
          }}
          onCreate={createAccount}
          onEdit={editAccount}
        />
      )}

      {confirmTarget && (
        <AccountStateConfirmModal
          account={confirmTarget.account}
          action={confirmTarget.action}
          onClose={() => setConfirmTarget(null)}
          onConfirm={toggleOrDeleteAccount}
        />
      )}
    </div>
  );
}

function AccountFormModal({
  editing,
  departments,
  categories,
  onClose,
  onCreate,
  onEdit,
}: {
  editing: AdminManagedAccount | null;
  departments: { id: string; name: string }[];
  categories: string[];
  onClose: () => void;
  onCreate: ReturnType<typeof useAdmin>["createAccount"];
  onEdit: ReturnType<typeof useAdmin>["editAccount"];
}) {
  const [employeeCode, setEmployeeCode] = useState(editing?.employeeCode ?? "");
  const [fullName, setFullName] = useState(editing?.fullName ?? "");
  const [username, setUsername] = useState(editing?.username ?? "");
  const [email, setEmail] = useState(editing?.email ?? "");
  const [phone, setPhone] = useState(editing?.phone ?? "");
  const [kind, setKind] = useState<"internal" | "partner">(
    editing?.kind ?? "internal",
  );
  const [unitId, setUnitId] = useState(
    editing?.unitId && editing.unitId !== "external"
      ? editing.unitId
      : departments[0]?.id ?? "unit-khoa-th",
  );
  const [password, setPassword] = useState("");
  const [assignedRole, setAssignedRole] = useState<AssignableRole>("creator");
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (editing) {
        await onEdit(editing.id, {
          employeeCode,
          fullName,
          username,
          email,
          phone,
          kind,
          unitId,
          ...(password ? { password } : {}),
          reason: reason || "Cập nhật thông tin tài khoản",
        });
      } else {
        await onCreate({
          employeeCode,
          fullName,
          username,
          email,
          phone,
          kind,
          unitId,
          password,
          status: "active",
          assignedRole: kind === "partner" ? "partner" : assignedRole,
          active: true,
          unitIds: kind === "partner" ? [] : [unitId],
          categories: kind === "partner" ? [] : categories,
          extraPermissions: [],
          reason: reason || "Khởi tạo tài khoản mới từ cổng Admin",
        });
      }
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể lưu tài khoản.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className='ad-modal-backdrop' role='dialog' aria-modal='true'>
      <div className='ad-modal-box'>
        <div className='ad-modal-head'>
          <h2>
            {editing
              ? `Chỉnh sửa thông tin — ${editing.fullName}`
              : "Tạo tài khoản Cán bộ / Đối tác mới"}
          </h2>
          <button
            type='button'
            className='ui-modal-close'
            onClick={onClose}
            aria-label='Đóng'>
            ✕
          </button>
        </div>

        <form className='ad-modal-body' onSubmit={handleSubmit}>
          {error && (
            <div className='ad-notice error' role='alert'>
              {error}
            </div>
          )}

          <div className='ad-form-grid'>
            <div className='ui-form-field'>
              <label>Mã cán bộ / Mã TK *</label>
              <input
                className='ui-input'
                value={employeeCode}
                onChange={(e) => setEmployeeCode(e.target.value)}
                placeholder='VD: UED-KTIN-025'
                required
              />
            </div>

            <div className='ui-form-field'>
              <label>Họ và tên (Mẫu ẩn danh) *</label>
              <input
                className='ui-input'
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder='VD: ThS. Giảng viên Chuyên môn C'
                required
              />
            </div>

            <div className='ui-form-field'>
              <label>Tên đăng nhập *</label>
              <input
                className='ui-input'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder='VD: giangvien-c.demo'
                required
              />
            </div>

            <div className='ui-form-field'>
              <label>Email *</label>
              <input
                type='email'
                className='ui-input'
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder='giangvien-c@clm-template.edu.vn'
                required
              />
            </div>

            <div className='ui-form-field'>
              <label>Số điện thoại</label>
              <input
                className='ui-input'
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div className='ui-form-field'>
              <label>Loại tài khoản</label>
              <select
                className='ui-input'
                value={kind}
                onChange={(e) =>
                  setKind(e.target.value as "internal" | "partner")
                }>
                <option value='internal'>Cán bộ nội bộ Trường</option>
                <option value='partner'>Đối tác bên ngoài</option>
              </select>
            </div>

            {kind === "internal" && (
              <div className='ui-form-field'>
                <label>Đơn vị / Phòng / Khoa</label>
                <select
                  className='ui-input'
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className='ui-form-field'>
              <label>
                {editing
                  ? "Mật khẩu mới (để trống nếu giữ nguyên)"
                  : "Mật khẩu khởi tạo * (tối thiểu 12 ký tự)"}
              </label>
              <input
                type='password'
                className='ui-input'
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder='Tối thiểu 12 ký tự (VD: UED@Demo2026!)'
                required={!editing}
                minLength={12}
              />
            </div>

            {!editing && kind === "internal" && (
              <div className='ui-form-field'>
                <label>Vai trò CLM ban đầu</label>
                <select
                  className='ui-input'
                  value={assignedRole}
                  onChange={(e) =>
                    setAssignedRole(e.target.value as AssignableRole)
                  }>
                  <option value='creator'>Người tạo hợp đồng</option>
                  <option value='reviewer'>Người thẩm định hợp đồng</option>
                  <option value='approver'>Người duyệt hợp đồng</option>
                  <option value='manager'>Người quản lý hệ thống</option>
                  <option value='unassigned'>Chưa cấp quyền</option>
                </select>
              </div>
            )}
          </div>

          <div className='ui-form-field'>
            <label>Ghi chú / Lý do</label>
            <input
              className='ui-input'
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder='Ghi chú lưu vào lịch sử quản trị tài khoản'
            />
          </div>

          <div className='ui-form-actions'>
            <button
              type='button'
              className='ui-button ui-button-secondary'
              onClick={onClose}>
              Hủy
            </button>
            <button
              type='submit'
              disabled={submitting}
              className='ui-button ui-button-primary'>
              {submitting
                ? "Đang lưu..."
                : editing
                  ? "Lưu thay đổi"
                  : "Tạo tài khoản"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AccountStateConfirmModal({
  account,
  action,
  onClose,
  onConfirm,
}: {
  account: AdminManagedAccount;
  action: "lock" | "unlock" | "delete";
  onClose: () => void;
  onConfirm: ReturnType<typeof useAdmin>["toggleOrDeleteAccount"];
}) {
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const actionTitle =
    action === "lock"
      ? "Khóa tài khoản"
      : action === "unlock"
        ? "Mở khóa tài khoản"
        : "Xóa (vô hiệu hóa) tài khoản";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!reason.trim()) {
      setError("Vui lòng nhập lý do thực hiện.");
      return;
    }
    setSubmitting(true);
    try {
      await onConfirm(account.id, action, reason.trim());
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Thao tác không thành công.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className='ad-modal-backdrop' role='dialog' aria-modal='true'>
      <div className='ad-modal-box' style={{ width: "min(520px, 100%)" }}>
        <div className='ad-modal-head'>
          <h2>Xác nhận {actionTitle.toLowerCase()}</h2>
          <button
            type='button'
            className='ui-modal-close'
            onClick={onClose}
            aria-label='Đóng'>
            ✕
          </button>
        </div>

        <form className='ad-modal-body' onSubmit={handleSubmit}>
          {error && (
            <div className='ad-notice error' role='alert'>
              {error}
            </div>
          )}

          <p style={{ marginTop: 0 }}>
            Tài khoản: <strong>{account.fullName}</strong> (
            <code>{account.employeeCode}</code>)
          </p>

          <p style={{ fontSize: 13.5, color: "#52616f" }}>
            {action === "delete"
              ? "Tài khoản sẽ bị vô hiệu hóa và thu hồi quyền truy cập CLM. Hồ sơ hợp đồng và nhật ký lịch sử vẫn được bảo toàn."
              : action === "lock"
                ? "Phiên đăng nhập hiện tại của tài khoản sẽ bị hủy ngay lập tức."
                : "Tài khoản được mở khóa trở lại với cấu hình quyền hiện có."}
          </p>

          <div className='ui-form-field'>
            <label>
              Lý do thực hiện <span className='ui-required'>*</span>
            </label>
            <textarea
              className='ui-input ui-textarea'
              style={{ minHeight: 76 }}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            />
          </div>

          <div className='ui-form-actions'>
            <button
              type='button'
              className='ui-button ui-button-secondary'
              onClick={onClose}>
              Hủy
            </button>
            <button
              type='submit'
              disabled={submitting}
              className={`ui-button ${
                action === "delete" ? "ui-button-danger" : "ui-button-primary"
              }`}>
              {submitting ? "Đang xử lý..." : actionTitle}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
