import { useState } from "react";

import type {
  AdminManagedAccount,
  AssignableRole,
} from "../../api/adminApi";
import { ADMIN_ROLE_LABELS, useAdmin } from "../../context/AdminContext";
import AdminPermissionModal from "./AdminPermissionModal";

export default function AdminPermissionsPage() {
  const { accounts, departments, notice, clearNotice } = useAdmin();
  const [roleFilter, setRoleFilter] = useState("");
  const [search, setSearch] = useState("");
  const [permTarget, setPermTarget] = useState<AdminManagedAccount | null>(null);

  const filtered = accounts.filter((acc) => {
    const role = acc.assignment?.assignedRole ?? "unassigned";
    if (roleFilter && role !== roleFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      if (
        ![acc.fullName, acc.employeeCode, acc.unitName, acc.username]
          .join(" ")
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  function describeScope(acc: AdminManagedAccount): string {
    const assign = acc.assignment;
    const role = assign?.assignedRole ?? "unassigned";
    const isActive = role !== "unassigned" && assign?.active !== false;
    if (acc.id === "cb-admin-co") return "Toàn bộ phân hệ Quản trị tài khoản";
    if (!isActive) return "—";
    if (role === "partner") return "Chỉ các hợp đồng được mời qua mã OTP";
    const unitNames = (assign?.unitIds ?? []).map(
      (id) => departments.find((d) => d.id === id)?.name ?? id,
    );
    const unitText =
      unitNames.length === departments.length
        ? "Tất cả đơn vị"
        : unitNames.join(", ") || acc.unitName;
    const catText = (assign?.categories ?? []).join(", ") || "Theo mẫu được cấp";
    return `${unitText} · ${catText}`;
  }

  return (
    <div>
      <div className='ad-section-banner'>Phân quyền sử dụng CLM</div>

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
          <h1>Phân quyền sử dụng hệ thống CLM – UED</h1>
          <p>
            Kiểm soát vai trò được gán cứng (Role-Locked), phạm vi đơn vị, loại
            hợp đồng và quyền nghiệp vụ bổ sung của từng tài khoản.
          </p>
        </div>
      </div>

      <section className='portal-filter'>
        <div className='portal-filter-grid'>
          <label className='portal-filter-field portal-filter-wide'>
            <span>Tìm kiếm cán bộ / đối tác</span>
            <input
              type='text'
              placeholder='Nhập tên người dùng, mã cán bộ, đơn vị...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <label className='portal-filter-field'>
            <span>Lọc theo vai trò</span>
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
        </div>
      </section>

      <div className='ui-table-container'>
        <table className='ui-table'>
          <thead>
            <tr>
              <th>STT</th>
              <th>Đơn vị</th>
              <th>Người dùng</th>
              <th>Vai trò &amp; Số lượng quyền</th>
              <th>Phạm vi áp dụng</th>
              <th>Trạng thái quyền</th>
              <th>Thao tác</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((acc, idx) => {
              const isRoot = acc.id === "cb-admin-co";
              const role = acc.assignment?.assignedRole ?? "unassigned";
              const isActive =
                isRoot ||
                (role !== "unassigned" && acc.assignment?.active !== false);

              return (
                <tr key={acc.id}>
                  <td>{idx + 1}</td>
                  <td>{acc.unitName}</td>
                  <td>
                    <strong>{acc.fullName}</strong>
                    <div style={{ fontSize: 12.5, color: "#64748b" }}>
                      {acc.employeeCode} · <code>{acc.username}</code>
                    </div>
                  </td>
                  <td>
                    <div>{ADMIN_ROLE_LABELS[role]}</div>
                    {isActive && !isRoot && (
                      <small style={{ color: "#245f91", fontWeight: 600 }}>
                        {acc.effectivePermissions.length} quyền hiệu lực (
                        {acc.assignment?.extraPermissions?.length ?? 0} bổ sung)
                      </small>
                    )}
                  </td>
                  <td style={{ maxWidth: 320 }}>{describeScope(acc)}</td>
                  <td>
                    <span
                      className={`ui-badge ${
                        isActive
                          ? "ui-badge-green"
                          : acc.assignment?.revokedAt
                            ? "ui-badge-red"
                            : "ui-badge-gray"
                      }`}>
                      {isActive
                        ? "Đang có hiệu lực"
                        : acc.assignment?.revokedAt
                          ? "Đã thu hồi quyền"
                          : "Chưa cấp quyền"}
                    </span>
                  </td>
                  <td>
                    {isRoot ?
                      <span style={{ color: "#64748b", fontSize: 13 }}>—</span>
                    : <button
                        type='button'
                        className={`ui-button ui-button-sm ${
                          isActive ? "ui-button-secondary" : "ui-button-primary"
                        }`}
                        onClick={() => setPermTarget(acc)}>
                        {isActive ? "Chỉnh sửa quyền" : "Cấp quyền"}
                      </button>
                    }
                  </td>
                </tr>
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
    </div>
  );
}
