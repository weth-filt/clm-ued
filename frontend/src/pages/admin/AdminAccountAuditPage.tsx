import { useState } from "react";

import { useAdmin } from "../../context/AdminContext";

export default function AdminAccountAuditPage() {
  const { events } = useAdmin();
  const [search, setSearch] = useState("");

  const filtered = events.filter((ev) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return [ev.actor, ev.account, ev.action, ev.before, ev.after, ev.reason]
      .join(" ")
      .toLowerCase()
      .includes(q);
  });

  return (
    <div>
      <div className='ad-section-banner'>Lịch sử cấp quyền &amp; Thay đổi tài khoản</div>

      <div className='ad-page-head'>
        <div>
          <h1>Lịch sử Cấp quyền &amp; Thay đổi Tài khoản</h1>
          <p>
            Nhật ký kiểm toán bất biến ghi nhận mọi thao tác tạo tài khoản, gán
            quyền, thu hồi quyền, khóa hoặc vô hiệu hóa.
          </p>
        </div>
      </div>

      <section className='portal-filter'>
        <div className='portal-filter-grid'>
          <label className='portal-filter-field portal-filter-wide'>
            <span>Tìm kiếm nhật ký</span>
            <input
              type='text'
              placeholder='Tìm theo tài khoản, thao tác, người thực hiện, lý do...'
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </div>
      </section>

      <div className='ui-table-container'>
        <table className='ui-table'>
          <thead>
            <tr>
              <th>STT</th>
              <th>Thời gian</th>
              <th>Người thực hiện</th>
              <th>Tài khoản tác động</th>
              <th>Thao tác</th>
              <th>Trước thay đổi</th>
              <th>Sau thay đổi</th>
              <th>Lý do</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length === 0 ?
              <tr>
                <td colSpan={8} className='ui-state'>
                  Chưa có bản ghi lịch sử cấp quyền nào khớp bộ lọc.
                </td>
              </tr>
            : filtered.map((ev, idx) => (
                <tr key={ev.id}>
                  <td>{idx + 1}</td>
                  <td>
                    {new Date(ev.timestamp).toLocaleString("vi-VN")}
                  </td>
                  <td>{ev.actor}</td>
                  <td>
                    <strong>{ev.account}</strong>
                  </td>
                  <td>
                    <span className='ui-badge ui-badge-blue'>{ev.action}</span>
                  </td>
                  <td>{ev.before}</td>
                  <td>{ev.after}</td>
                  <td>{ev.reason}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
