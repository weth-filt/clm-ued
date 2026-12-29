import { useState, type FormEvent } from "react";

import type {
  AdminManagedAccount,
  AssignableRole,
  UpdatePermissionPayload,
} from "../../api/adminApi";
import { ADMIN_ROLE_LABELS, useAdmin } from "../../context/AdminContext";

interface AdminPermissionModalProps {
  account: AdminManagedAccount;
  onClose: () => void;
}

export default function AdminPermissionModal({
  account,
  onClose,
}: AdminPermissionModalProps) {
  const { departments, categories, permissionPolicy, savePermission } =
    useAdmin();

  const existing = account.assignment;
  const currentRole: AssignableRole =
    existing?.assignedRole && existing.assignedRole !== "admin"
      ? existing.assignedRole
      : "unassigned";

  const [selectedRole, setSelectedRole] = useState<AssignableRole>(currentRole);
  const [active, setActive] = useState<boolean>(
    Boolean(
      currentRole !== "unassigned" && existing?.active !== false,
    ),
  );
  const [unitIds, setUnitIds] = useState<string[]>(
    existing?.unitIds?.length
      ? existing.unitIds
      : account.kind === "partner"
        ? []
        : [account.unitId],
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    existing?.categories?.length ? existing.categories : categories,
  );
  const [extraPermissions, setExtraPermissions] = useState<string[]>(
    existing?.extraPermissions ?? [],
  );
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableRoles: AssignableRole[] =
    account.kind === "partner"
      ? ["unassigned", "partner"]
      : ["unassigned", "creator", "reviewer", "approver", "manager"];

  const policy = permissionPolicy[selectedRole] ?? { basic: [], optional: [] };
  const needsScope =
    selectedRole !== "unassigned" && selectedRole !== "partner";

  function handleRoleChange(nextRole: AssignableRole) {
    setSelectedRole(nextRole);
    setActive(nextRole !== "unassigned");
    setExtraPermissions([]);
    if (nextRole === "partner" || nextRole === "unassigned") {
      setUnitIds([]);
      setSelectedCategories([]);
    } else {
      if (unitIds.length === 0) setUnitIds([account.unitId]);
      if (selectedCategories.length === 0) setSelectedCategories(categories);
    }
  }

  function toggleItem(list: string[], value: string): string[] {
    return list.includes(value)
      ? list.filter((item) => item !== value)
      : [...list, value];
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!reason.trim()) {
      setError("Vui lòng nhập lý do cấp hoặc điều chỉnh quyền.");
      return;
    }
    if (active && needsScope && (unitIds.length === 0 || selectedCategories.length === 0)) {
      setError("Chọn ít nhất một đơn vị và một loại hợp đồng hợp lệ.");
      return;
    }

    const payload: UpdatePermissionPayload = {
      assignedRole: selectedRole,
      active: selectedRole !== "unassigned" && active,
      unitIds: needsScope ? unitIds : [],
      categories: needsScope ? selectedCategories : [],
      extraPermissions,
      reason: reason.trim(),
    };

    setSubmitting(true);
    try {
      await savePermission(account.id, payload);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể lưu phân quyền.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className='ad-modal-backdrop' role='dialog' aria-modal='true'>
      <div className='ad-modal-box'>
        <div className='ad-modal-head'>
          <h2>Cấp quyền &amp; Phạm vi nghiệp vụ — {account.fullName}</h2>
          <button
            type='button'
            className='ui-modal-close'
            onClick={onClose}
            aria-label='Đóng hộp thoại'>
            ✕
          </button>
        </div>

        <form className='ad-modal-body' onSubmit={handleSubmit}>
          {error && (
            <div className='ad-notice error' role='alert'>
              {error}
            </div>
          )}

          <div
            style={{
              padding: "10px 14px",
              background: "#f8fafc",
              border: "1px solid #dce2e8",
              borderRadius: 5,
              marginBottom: 14,
              fontSize: 13.5,
            }}>
            <strong>{account.employeeCode}</strong> · {account.fullName} (
            <code>{account.username}</code>)
            <br />
            <span style={{ color: "#52616f" }}>
              {account.unitName} · {account.email}
            </span>
          </div>

          <div className='ad-form-grid'>
            <div className='ui-form-field'>
              <label htmlFor='grant-role'>Vai trò sử dụng CLM</label>
              <select
                id='grant-role'
                className='ui-input'
                value={selectedRole}
                onChange={(e) =>
                  handleRoleChange(e.target.value as AssignableRole)
                }>
                {availableRoles.map((r) => (
                  <option key={r} value={r}>
                    {ADMIN_ROLE_LABELS[r]}
                  </option>
                ))}
              </select>
            </div>

            <div className='ui-form-field' style={{ justifyContent: "flex-end" }}>
              <label className='ad-check-row' style={{ paddingTop: 26 }}>
                <input
                  type='checkbox'
                  checked={active}
                  disabled={selectedRole === "unassigned"}
                  onChange={(e) => setActive(e.target.checked)}
                />
                <span>Quyền đang có hiệu lực kích hoạt</span>
              </label>
            </div>
          </div>

          {needsScope && (
            <div style={{ marginTop: 6 }}>
              <strong style={{ fontSize: 14, color: "#074c7c" }}>
                Phạm vi đơn vị &amp; loại hợp đồng được phép
              </strong>
              <div className='ad-scope-columns'>
                <div className='ad-scope-box'>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}>
                    <strong>Đơn vị / Phòng / Khoa</strong>
                    <button
                      type='button'
                      className='ui-button ui-button-secondary ui-button-sm'
                      onClick={() =>
                        setUnitIds(
                          unitIds.length === departments.length
                            ? [account.unitId]
                            : departments.map((d) => d.id),
                        )
                      }>
                      {unitIds.length === departments.length
                        ? "Chỉ đơn vị gốc"
                        : "Chọn tất cả"}
                    </button>
                  </div>
                  {departments.map((dept) => (
                    <label key={dept.id} className='ad-check-row'>
                      <input
                        type='checkbox'
                        checked={unitIds.includes(dept.id)}
                        onChange={() =>
                          setUnitIds((prev) => toggleItem(prev, dept.id))
                        }
                      />
                      <span>{dept.name}</span>
                    </label>
                  ))}
                </div>

                <div className='ad-scope-box'>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 6,
                    }}>
                    <strong>Loại hợp đồng</strong>
                    <button
                      type='button'
                      className='ui-button ui-button-secondary ui-button-sm'
                      onClick={() =>
                        setSelectedCategories(
                          selectedCategories.length === categories.length
                            ? []
                            : categories,
                        )
                      }>
                      {selectedCategories.length === categories.length
                        ? "Bỏ chọn"
                        : "Chọn tất cả"}
                    </button>
                  </div>
                  {categories.map((cat) => (
                    <label key={cat} className='ad-check-row'>
                      <input
                        type='checkbox'
                        checked={selectedCategories.includes(cat)}
                        onChange={() =>
                          setSelectedCategories((prev) => toggleItem(prev, cat))
                        }
                      />
                      <span>{cat}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className='ad-scope-columns' style={{ marginTop: 14 }}>
            <div className='ad-scope-box'>
              <strong>Quyền cơ bản của vai trò (tự động cấp)</strong>
              {policy.basic.length === 0 ?
                <p style={{ fontSize: 13, color: "#64748b" }}>
                  Chưa có quyền nghiệp vụ khi ở trạng thái chưa cấp quyền.
                </p>
              : policy.basic.map((perm) => (
                  <label key={perm.id} className='ad-check-row'>
                    <input type='checkbox' checked disabled />
                    <span>{perm.label}</span>
                  </label>
                ))}
            </div>

            <div className='ad-scope-box'>
              <strong>Quyền bổ sung (Admin chọn thêm nếu cần)</strong>
              {policy.optional.length === 0 ?
                <p style={{ fontSize: 13, color: "#64748b" }}>
                  Vai trò này không có quyền bổ sung mở rộng.
                </p>
              : policy.optional.map((perm) => (
                  <label key={perm.id} className='ad-check-row'>
                    <input
                      type='checkbox'
                      disabled={!active}
                      checked={extraPermissions.includes(perm.id)}
                      onChange={() =>
                        setExtraPermissions((prev) => toggleItem(prev, perm.id))
                      }
                    />
                    <span>{perm.label}</span>
                  </label>
                ))}
            </div>
          </div>

          <div className='ui-form-field' style={{ marginTop: 14 }}>
            <label htmlFor='grant-reason'>
              Lý do cấp / thay đổi quyền <span className='ui-required'>*</span>
            </label>
            <textarea
              id='grant-reason'
              className='ui-input ui-textarea'
              style={{ minHeight: 74 }}
              placeholder='Ví dụ: Phân công giảng viên phụ trách lập hồ sơ hợp đồng học kỳ I...'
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
              className='ui-button ui-button-primary'>
              {submitting ? "Đang lưu..." : "Lưu phân quyền"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
