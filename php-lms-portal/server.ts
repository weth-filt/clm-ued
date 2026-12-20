import express from 'express';
import cors from 'cors';

const PHP_PORTAL_PORT = Number(process.env.PHP_PORTAL_PORT || 8080);
const CLM_API_BASE = (process.env.CLM_API_BASE || 'http://127.0.0.1:4000').replace(/\/+$/, '');
const CLM_WEB_BASE = (process.env.CLM_FRONTEND_URL || 'http://localhost:5173').replace(/\/+$/, '');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

// Proxy API calls from Standalone PHP School Admin Server (:8080) -> CLM Core API (:4000) with Admin privileges
app.use('/portal-api', async (req, res) => {
  const targetUrl = `${CLM_API_BASE}/api${req.url}`;
  try {
    const init: RequestInit = {
      method: req.method,
      headers: {
        'Content-Type': 'application/json',
        'x-clm-role': 'admin',
        'x-clm-role-locked': 'true',
        'x-clm-actor-id': 'cb-admin-co',
      },
    };
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      init.body = JSON.stringify(req.body ?? {});
    }
    const upstream = await fetch(targetUrl, init);
    const text = await upstream.text();
    res.status(upstream.status);
    res.setHeader('Content-Type', upstream.headers.get('content-type') || 'application/json');
    res.send(text);
  } catch (err) {
    res.status(502).json({
      success: false,
      message:
        err instanceof Error
          ? `Không kết nối được CLM API (${CLM_API_BASE}): ${err.message}`
          : 'Lỗi kết nối CLM API',
    });
  }
});

app.get('/', (_req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Server Trường (PHP Portal) — Admin Quản lý Nhân sự & Phân quyền Hợp đồng</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    :root {
      --primary: #1e3a8a;
      --primary-hover: #1d4ed8;
      --primary-subtle: #eff6ff;
      --bg: #f8fafc;
      --surface: #ffffff;
      --subtle: #f1f5f9;
      --line: #e2e8f0;
      --line-strong: #cbd5e1;
      --ink: #0f172a;
      --muted: #475569;
      --light-muted: #64748b;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: "Be Vietnam Pro", system-ui, -apple-system, sans-serif;
      background: var(--bg);
      color: var(--ink);
      line-height: 1.5;
    }

    /* Sticky Top Toolbar */
    .topbar {
      position: sticky;
      top: 0;
      z-index: 40;
      background: rgba(255, 255, 255, 0.96);
      backdrop-filter: blur(8px);
      border-bottom: 1px solid var(--line);
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
    }
    .topbar-inner {
      max-width: 1320px;
      margin: 0 auto;
      height: 58px;
      padding: 0 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      min-width: 0;
    }
    .logo-box {
      width: 34px;
      height: 34px;
      border-radius: 9px;
      background: var(--primary);
      color: #fff;
      font-weight: 800;
      font-size: 12px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .brand-title {
      font-size: 14px;
      font-weight: 700;
      color: var(--ink);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .port-tag {
      font-size: 11px;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 6px;
      background: #fae8ff;
      color: #86198f;
      border: 1px solid #f0abfc;
      white-space: nowrap;
    }
    .top-actions {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-shrink: 0;
    }
    .admin-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 600;
      background: #ecfdf5;
      color: #065f46;
      border: 1px solid #a7f3d0;
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #10b981;
    }

    /* Buttons */
    button, .btn-link {
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      border-radius: 8px;
      padding: 7px 12px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      text-decoration: none;
      transition: 0.15s;
      border: 1px solid transparent;
    }
    .btn-primary {
      background: var(--primary);
      color: #fff;
    }
    .btn-primary:hover { background: var(--primary-hover); }
    .btn-outline {
      background: var(--surface);
      color: var(--ink);
      border-color: var(--line-strong);
    }
    .btn-outline:hover { background: var(--subtle); }
    .btn-danger {
      background: #fef2f2;
      color: #b91c1c;
      border-color: #fecaca;
    }
    .btn-danger:hover { background: #fee2e2; }
    .btn-sm { padding: 5px 10px; font-size: 12px; }

    /* Help (?) Popover */
    .help-wrap { position: relative; display: inline-flex; align-items: center; }
    .help-btn {
      width: 22px;
      height: 22px;
      padding: 0;
      border-radius: 50%;
      border: 1px solid var(--line-strong);
      background: var(--subtle);
      color: var(--muted);
      font-size: 12px;
      font-weight: 700;
      display: inline-grid;
      place-items: center;
    }
    .help-btn:hover {
      background: var(--primary-subtle);
      color: var(--primary);
      border-color: var(--primary);
    }
    .help-pop {
      display: none;
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      width: 330px;
      max-width: 90vw;
      background: var(--surface);
      border: 1px solid var(--line-strong);
      border-radius: 12px;
      padding: 14px;
      box-shadow: 0 12px 28px rgba(15, 23, 42, 0.14);
      z-index: 60;
      font-size: 12px;
      font-weight: 400;
      color: var(--muted);
      text-align: left;
    }
    .help-pop.left { right: auto; left: 0; }
    .help-pop.open { display: block; }
    .help-pop h4 {
      margin: 0 0 8px;
      font-size: 12.5px;
      color: var(--ink);
      border-bottom: 1px solid var(--line);
      padding-bottom: 6px;
    }
    .help-pop ul { margin: 0; padding-left: 16px; }
    .help-pop li { margin-bottom: 5px; }

    /* Container */
    .container {
      max-width: 1320px;
      margin: 20px auto 40px;
      padding: 0 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    /* Summary & BGH Control Bar */
    .control-strip {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 14px 18px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
    }
    .stats-inline {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 18px;
    }
    .stat-item {
      display: flex;
      align-items: baseline;
      gap: 6px;
      font-size: 12.5px;
      color: var(--muted);
    }
    .stat-item b {
      font-size: 18px;
      color: var(--primary);
      font-variant-numeric: tabular-nums;
    }
    .bgh-controls {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
    }
    .status-toggle {
      padding: 5px 11px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      border: 1px solid var(--line-strong);
      background: var(--surface);
    }
    .status-toggle.on {
      background: #ecfdf5;
      color: #065f46;
      border-color: #6ee7b7;
    }
    .status-toggle.off {
      background: #fef2f2;
      color: #991b1b;
      border-color: #fca5a5;
    }

    /* Main Staff & Role Card */
    .card {
      background: var(--surface);
      border: 1px solid var(--line);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);
    }
    .card-head {
      padding: 16px 20px;
      border-bottom: 1px solid var(--line);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .card-title-group {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .card-title-group h1 {
      margin: 0;
      font-size: 17px;
      font-weight: 700;
    }
    .filter-bar {
      padding: 12px 20px;
      background: var(--subtle);
      border-bottom: 1px solid var(--line);
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
    }
    .pills {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .filter-pill {
      padding: 5px 11px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      background: var(--surface);
      color: var(--muted);
      border: 1px solid var(--line);
    }
    .filter-pill.active {
      background: var(--primary);
      color: #fff;
      border-color: var(--primary);
    }
    .search-input {
      height: 34px;
      width: 260px;
      max-width: 100%;
      border-radius: 8px;
      border: 1px solid var(--line-strong);
      padding: 0 12px;
      font-family: inherit;
      font-size: 12.5px;
      background: var(--surface);
    }
    .search-input:focus {
      outline: 2px solid var(--primary);
      border-color: transparent;
    }

    /* Table */
    .table-wrap { overflow-x: auto; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13px;
    }
    th, td {
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid var(--line);
      vertical-align: middle;
    }
    th {
      background: #f8fafc;
      font-size: 11.5px;
      font-weight: 700;
      color: var(--muted);
      text-transform: uppercase;
      letter-spacing: 0.02em;
    }
    tbody tr:hover { background: #f8fafc; }

    /* Position Badges */
    .pos-badge {
      display: inline-block;
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 11.5px;
      font-weight: 700;
    }
    .pos-bgh { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
    .pos-head { background: #e0e7ff; color: #3730a3; border: 1px solid #c7d2fe; }
    .pos-staff { background: #f1f5f9; color: #334155; border: 1px solid #cbd5e1; }
    .pos-admin { background: #ecfdf5; color: #065f46; border: 1px solid #a7f3d0; }

    /* Role Select Dropdown */
    .role-select {
      height: 35px;
      min-width: 235px;
      padding: 0 10px;
      border-radius: 8px;
      font-family: inherit;
      font-size: 12.5px;
      font-weight: 600;
      cursor: pointer;
      border: 1.5px solid var(--line-strong);
      background: var(--surface);
      color: var(--ink);
    }
    .role-select.role-creator { background: #eff6ff; border-color: #93c5fd; color: #1e40af; }
    .role-select.role-reviewer { background: #f5f3ff; border-color: #c4b5fd; color: #5b21b6; }
    .role-select.role-approver { background: #fffbeb; border-color: #fcd34d; color: #92400e; }
    .role-select.role-admin { background: #ecfdf5; border-color: #6ee7b7; color: #065f46; }
    .role-select.role-unassigned { background: #f8fafc; border-color: #cbd5e1; color: #64748b; }

    .saved-tag {
      display: inline-block;
      margin-left: 8px;
      font-size: 11px;
      font-weight: 700;
      color: #059669;
    }

    /* Modal */
    .modal-backdrop {
      display: none;
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.45);
      z-index: 80;
      place-items: center;
      padding: 16px;
    }
    .modal-backdrop.open { display: grid; }
    .modal {
      width: 100%;
      max-width: 460px;
      background: var(--surface);
      border-radius: 14px;
      border: 1px solid var(--line);
      padding: 20px;
      box-shadow: 0 20px 40px rgba(15, 23, 42, 0.2);
    }
    .modal h3 { margin: 0 0 14px; font-size: 16px; }
    .field { margin-bottom: 12px; }
    .field label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 4px; color: var(--muted); }
    .field input, .field select {
      width: 100%;
      height: 36px;
      border-radius: 8px;
      border: 1px solid var(--line-strong);
      padding: 0 10px;
      font-family: inherit;
      font-size: 13px;
    }

    /* Toast */
    .toast {
      position: fixed;
      right: 18px;
      bottom: 18px;
      z-index: 90;
      background: #0f172a;
      color: #fff;
      padding: 11px 16px;
      border-radius: 10px;
      font-size: 12.5px;
      font-weight: 600;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
      display: none;
    }
    .toast.show { display: block; }
  </style>
</head>
<body>
  <!-- Sticky Topbar -->
  <header class="topbar">
    <div class="topbar-inner">
      <div class="brand">
        <div class="logo-box">PHP</div>
        <span class="brand-title">Server Trường — Quản trị Nhân sự &amp; Phân quyền Hợp đồng</span>
        <span class="port-tag">LOCAL 1 &bull; :8080</span>
        <div class="help-wrap">
          <button type="button" class="help-btn" data-help="help-main" aria-label="Hướng dẫn">?</button>
          <div id="help-main" class="help-pop left">
            <h4>Cách vận hành 2 Server Local</h4>
            <ul>
              <li><strong>Trang này (localhost:8080):</strong> Đóng vai trò Server của Trường do <strong>Admin (Cô)</strong> nắm giữ danh sách Hiệu trưởng, Phó Hiệu trưởng, Trưởng phòng, Giảng viên...</li>
              <li><strong>Chọn quyền trực tiếp:</strong> Chọn quyền ở cột bên cạnh từng người, hệ thống tự động lưu ngay sang Web Hợp đồng.</li>
              <li><strong>Web Hợp đồng (localhost:5173):</strong> Khi người đó đăng nhập bên Web Hợp đồng (hoặc bấm nút mở nhanh), hệ thống hiển thị đúng giao diện vai trò đã được giao và khóa các chức năng khác.</li>
            </ul>
          </div>
        </div>
      </div>

      <div class="top-actions">
        <span class="admin-pill"><span class="dot"></span> Phiên: Admin Trường (Cô)</span>
        <a class="btn-link btn-outline btn-sm" href="${CLM_WEB_BASE}/architecture" target="_blank" rel="noopener">
          Sơ đồ 3D/2D &amp; Tiến trình &nearr;
        </a>
        <button type="button" class="btn-outline btn-sm" id="openAdminClmBtn">Cấu hình Mẫu HĐ (Admin) &nearr;</button>
        <a class="btn-link btn-primary" href="${CLM_WEB_BASE}/login" target="_blank" rel="noopener">
          Mở Web Hợp đồng (localhost:5173) &nearr;
        </a>
      </div>
    </div>
  </header>

  <main class="container">
    <!-- Top Control Strip: Stats + Leadership Presence + HR Store Tools -->
    <section class="control-strip">
      <div class="stats-inline" id="statsInline">
        <div class="stat-item"><b id="stStaff">—</b><span>nhân sự trường</span></div>
        <div class="stat-item"><b id="stAssigned">—</b><span>đã cấp quyền CLM</span></div>
        <div class="stat-item"><b id="stContracts">—</b><span>hợp đồng</span></div>
        <div class="stat-item"><b id="stPending">—</b><span>chờ BGH duyệt</span></div>
      </div>

      <div class="bgh-controls">
        <span style="font-size:12px;font-weight:600;color:var(--muted)">Ban Giám hiệu:</span>
        <button type="button" id="btnPrincipal" class="status-toggle on">Hiệu trưởng: Có mặt</button>
        <button type="button" id="btnVice" class="status-toggle on">Phó HT: Có mặt</button>
        <div class="help-wrap">
          <button type="button" class="help-btn" data-help="help-bgh" aria-label="Quy tắc vắng mặt">?</button>
          <div id="help-bgh" class="help-pop">
            <h4>Quy tắc vắng mặt Ban Giám hiệu</h4>
            <ul>
              <li><strong>Hiệu trưởng vắng mặt:</strong> Hệ thống tự ủy quyền cho Phó Hiệu trưởng ký duyệt thay.</li>
              <li><strong>Cả hai cùng vắng mặt:</strong> Hồ sơ trên Web Hợp đồng sẽ giữ nguyên trạng thái <em>Đang chờ phê duyệt</em>.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>

    <!-- Main Directory & Role Assignment Table -->
    <section class="card">
      <div class="card-head">
        <div class="card-title-group">
          <h1>Danh mục Vị trí, Cán bộ, Lãnh đạo Trường &amp; Phân quyền</h1>
          <div class="help-wrap">
            <button type="button" class="help-btn" data-help="help-table" aria-label="Hướng dẫn phân quyền">?</button>
            <div id="help-table" class="help-pop left">
              <h4>Hướng dẫn cấp quyền cho từng cán bộ</h4>
              <ul>
                <li>Đổi quyền ở ô chọn bên cạnh mỗi người để gán làm <strong>Người tạo</strong>, <strong>Thẩm định</strong>, <strong>Người duyệt</strong> hoặc <strong>Chưa cấp quyền</strong>.</li>
                <li>Sau khi gán quyền, người đó đăng nhập tại <strong>localhost:5173</strong> sẽ vào thẳng trang công việc của quyền đó.</li>
                <li>Khi kiểm thử xong, Cô có thể bấm <strong>Xóa dữ liệu mẫu</strong> để nạp danh sách thật của Trường.</li>
              </ul>
            </div>
          </div>
        </div>

        <div style="display:flex;flex-wrap:wrap;gap:8px">
          <button type="button" class="btn-primary btn-sm" id="btnAddStaff">+ Thêm cán bộ / vị trí</button>
          <button type="button" class="btn-outline btn-sm" id="btnSeed">Khôi phục mẫu</button>
          <button type="button" class="btn-danger btn-sm" id="btnClear">Xóa dữ liệu mẫu</button>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pills" id="filterPills">
          <button type="button" class="filter-pill active" data-filter="all">Tất cả</button>
          <button type="button" class="filter-pill" data-filter="bgh">Hiệu trưởng / Phó HT</button>
          <button type="button" class="filter-pill" data-filter="head">Trưởng phòng / Trưởng khoa</button>
          <button type="button" class="filter-pill" data-filter="lecturer">Giảng viên / Chuyên viên</button>
          <button type="button" class="filter-pill" data-filter="unassigned">Chưa cấp quyền</button>
        </div>
        <input type="search" id="searchInput" class="search-input" placeholder="Tìm tên, chức vụ, đơn vị, mã CB..." />
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Cán bộ / Định danh</th>
              <th>Vị trí / Chức vụ</th>
              <th>Khoa / Phòng ban</th>
              <th>Phân quyền trên Web Hợp đồng (CLM-UED)</th>
              <th style="text-align:right">Mở trang đảm nhiệm</th>
            </tr>
          </thead>
          <tbody id="staffTableBody">
            <tr><td colspan="5" style="text-align:center;padding:32px;color:var(--muted)">Đang tải danh mục cán bộ Trường...</td></tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>

  <!-- Add New Staff Modal -->
  <div class="modal-backdrop" id="addModal">
    <div class="modal">
      <h3>Thêm cán bộ / vị trí mới vào Kho Trường</h3>
      <form id="addStaffForm">
        <div class="field">
          <label for="fName">Tên / Định danh cán bộ (Ẩn danh tên thật) *</label>
          <input id="fName" required placeholder="VD: Giảng viên Chuyên môn C (Mẫu)" />
        </div>
        <div class="field">
          <label for="fPos">Vị trí / Chức vụ</label>
          <select id="fPos">
            <option value="cv-gv">Giảng viên</option>
            <option value="cv-cv">Chuyên viên</option>
            <option value="cv-tk">Trưởng khoa</option>
            <option value="cv-tp">Trưởng phòng</option>
            <option value="cv-pht">Phó Hiệu trưởng</option>
            <option value="cv-ht">Hiệu trưởng</option>
          </select>
        </div>
        <div class="field">
          <label for="fDeg">Học vị</label>
          <select id="fDeg">
            <option value="td-ths">Thạc sĩ (ThS.)</option>
            <option value="td-ts">Tiến sĩ (TS.)</option>
            <option value="td-dh">Cử nhân / Đại học (CN.)</option>
          </select>
        </div>
        <div class="field">
          <label for="fUnit">Đơn vị công tác</label>
          <select id="fUnit"></select>
        </div>
        <div class="field">
          <label for="fRole">Phân quyền ban đầu trên Web Hợp đồng</label>
          <select id="fRole">
            <option value="creator">Người tạo — Soạn thảo hợp đồng</option>
            <option value="reviewer">Thẩm định — Pháp chế / KH-TC</option>
            <option value="approver">Người duyệt — Ban Giám hiệu</option>
            <option value="unassigned">Chưa cấp quyền</option>
          </select>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:16px">
          <button type="button" class="btn-outline" id="btnCancelAdd">Hủy</button>
          <button type="submit" class="btn-primary">Lưu &amp; Phân quyền</button>
        </div>
      </form>
    </div>
  </div>

  <div class="toast" id="toastBox"></div>

  <script>
    const CLM_WEB_BASE = ${JSON.stringify(CLM_WEB_BASE)};
    let staffData = [];
    let unitsData = [];
    let leadership = { principalAvailable: true, vicePrincipalAvailable: true };
    let currentFilter = 'all';
    let savedHighlightId = null;

    function showToast(msg) {
      const el = document.getElementById('toastBox');
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(window.__toastTimer);
      window.__toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
    }

    // Help (?) Popover toggling
    document.querySelectorAll('[data-help]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-help');
        document.querySelectorAll('.help-pop').forEach((p) => {
          if (p.id !== id) p.classList.remove('open');
        });
        document.getElementById(id).classList.toggle('open');
      });
    });
    document.addEventListener('click', () => {
      document.querySelectorAll('.help-pop').forEach((p) => p.classList.remove('open'));
    });

    function positionBadgeClass(chucVuId, staffId) {
      if (staffId === 'cb-admin-co') return 'pos-badge pos-admin';
      if (chucVuId === 'cv-ht' || chucVuId === 'cv-pht') return 'pos-badge pos-bgh';
      if (chucVuId === 'cv-tp' || chucVuId === 'cv-tk') return 'pos-badge pos-head';
      return 'pos-badge pos-staff';
    }

    function matchFilter(item) {
      if (currentFilter === 'bgh') return item.CHUC_VU_ID === 'cv-ht' || item.CHUC_VU_ID === 'cv-pht';
      if (currentFilter === 'head') return item.CHUC_VU_ID === 'cv-tp' || item.CHUC_VU_ID === 'cv-tk';
      if (currentFilter === 'lecturer') return item.CHUC_VU_ID === 'cv-gv' || item.CHUC_VU_ID === 'cv-cv';
      if (currentFilter === 'unassigned') return item.assignedRole === 'unassigned';
      return true;
    }

    function renderTable() {
      const q = document.getElementById('searchInput').value.trim().toLowerCase();
      const rows = staffData.filter((s) => {
        if (!matchFilter(s)) return false;
        if (!q) return true;
        return (
          (s.displayName || '').toLowerCase().includes(q) ||
          (s.positionLabel || '').toLowerCase().includes(q) ||
          (s.unitName || '').toLowerCase().includes(q) ||
          (s.MA_CAN_BO || '').toLowerCase().includes(q)
        );
      });

      const tbody = document.getElementById('staffTableBody');
      if (rows.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:28px;color:var(--muted)">Không có cán bộ nào trong danh mục hiện tại.</td></tr>';
        return;
      }

      tbody.innerHTML = rows.map((s) => {
        const isRootAdmin = s.Id === 'cb-admin-co';
        const role = isRootAdmin ? 'admin' : (s.assignedRole || 'unassigned');
        const posLabel = isRootAdmin ? 'Admin Trường (Cô)' : (s.positionLabel || 'Cán bộ');
        const savedHtml = savedHighlightId === s.Id ? '<span class="saved-tag">&check; Đã lưu</span>' : '';

        return '<tr>' +
          '<td>' +
            '<div style="font-weight:700;color:var(--ink)">' + s.displayName + '</div>' +
            '<div style="font-size:11.5px;color:var(--light-muted)">' + (s.MA_CAN_BO || s.Id) + ' &bull; ' + (s.EMAIL || '') + '</div>' +
          '</td>' +
          '<td>' +
            '<span class="' + positionBadgeClass(s.CHUC_VU_ID, s.Id) + '">' + posLabel + '</span>' +
            '<div style="font-size:11.5px;color:var(--light-muted);margin-top:3px">Học vị: ' + (s.degreeLabel || '—') + '</div>' +
          '</td>' +
          '<td style="font-weight:500">' + (s.unitName || '—') + '</td>' +
          '<td>' +
            (isRootAdmin
              ? '<span class="pos-badge pos-admin">Quản trị hệ thống (Admin cố định)</span>'
              : '<select class="role-select role-' + role + '" data-staff-id="' + s.Id + '">' +
                  '<option value="unassigned"' + (role === 'unassigned' ? ' selected' : '') + '>Chưa cấp quyền (Khóa truy cập)</option>' +
                  '<option value="creator"' + (role === 'creator' ? ' selected' : '') + '>Người tạo — Soạn thảo hợp đồng</option>' +
                  '<option value="reviewer"' + (role === 'reviewer' ? ' selected' : '') + '>Thẩm định — Pháp chế / KH-TC</option>' +
                  '<option value="approver"' + (role === 'approver' ? ' selected' : '') + '>Người duyệt — Ban Giám hiệu</option>' +
                  '<option value="admin"' + (role === 'admin' ? ' selected' : '') + '>Quản trị — Admin hệ thống CLM</option>' +
                '</select>' + savedHtml) +
          '</td>' +
          '<td style="text-align:right;white-space:nowrap">' +
            (role === 'unassigned'
              ? '<span style="font-size:12px;color:var(--light-muted)">Chưa cấp quyền</span>'
              : '<button type="button" class="btn-outline btn-sm" data-launch-id="' + s.Id + '">Đăng nhập CLM &nearr;</button>') +
          '</td>' +
        '</tr>';
      }).join('');

      tbody.querySelectorAll('[data-staff-id]').forEach((sel) => {
        sel.addEventListener('change', async () => {
          const staffId = sel.getAttribute('data-staff-id');
          const nextRole = sel.value;
          const resp = await fetch('/portal-api/admin/role-assignments/' + encodeURIComponent(staffId), {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              assignedRole: nextRole,
              roleLocked: true,
              assignedBy: 'Admin Trường (Server PHP :8080)'
            })
          });
          const data = await resp.json();
          if (data.success) {
            savedHighlightId = staffId;
            await loadAll();
            showToast('Đã cập nhật quyền "' + (data.roleLabel || nextRole) + '" thành công!');
          } else {
            alert(data.message || 'Lỗi phân quyền');
          }
        });
      });

      tbody.querySelectorAll('[data-launch-id]').forEach((btn) => {
        btn.addEventListener('click', () => launchSso(btn.getAttribute('data-launch-id')));
      });
    }

    async function launchSso(staffId) {
      const resp = await fetch('/portal-api/sso/launch-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, source: 'php-school-server-8080' })
      });
      const data = await resp.json();
      if (data.success && data.ssoToken) {
        window.open(CLM_WEB_BASE + '/?sso_token=' + encodeURIComponent(data.ssoToken), '_blank');
      } else {
        alert(data.message || 'Không thể mở phiên đăng nhập');
      }
    }

    function renderBghButtons() {
      const btnP = document.getElementById('btnPrincipal');
      const btnV = document.getElementById('btnVice');
      btnP.textContent = 'Hiệu trưởng: ' + (leadership.principalAvailable ? 'Có mặt' : 'Vắng mặt');
      btnP.className = 'status-toggle ' + (leadership.principalAvailable ? 'on' : 'off');
      btnV.textContent = 'Phó HT: ' + (leadership.vicePrincipalAvailable ? 'Có mặt' : 'Vắng mặt');
      btnV.className = 'status-toggle ' + (leadership.vicePrincipalAvailable ? 'on' : 'off');
    }

    async function loadAll() {
      const [staffRes, feedRes] = await Promise.all([
        fetch('/portal-api/hr/proxy-staff'),
        fetch('/portal-api/lms/contracts-feed')
      ]);
      const staffJson = await staffRes.json();
      const feedJson = await feedRes.json();

      staffData = [...(staffJson.staff || [])];
      if (staffJson.fallbackAdmin && !staffData.some((x) => x.Id === staffJson.fallbackAdmin.Id)) {
        staffData.unshift(staffJson.fallbackAdmin);
      }
      unitsData = staffJson.units && staffJson.units.length
        ? staffJson.units
        : [
            { Id: 'unit-khoa-th', TEN_TO_CHUC: 'Khoa Tin học' },
            { Id: 'unit-khoa-toan', TEN_TO_CHUC: 'Khoa Toán' },
            { Id: 'unit-tchc', TEN_TO_CHUC: 'Phòng Tổ chức - Hành chính & Pháp chế' },
            { Id: 'unit-khtc', TEN_TO_CHUC: 'Phòng Kế hoạch - Tài chính' },
            { Id: 'unit-bgh', TEN_TO_CHUC: 'Ban Giám hiệu' },
          ];

      const unitSelect = document.getElementById('fUnit');
      unitSelect.innerHTML = unitsData.map((u) => '<option value="' + u.Id + '">' + u.TEN_TO_CHUC + '</option>').join('');

      leadership = staffJson.leadershipStatus || feedJson.summary?.leadershipStatus || leadership;
      renderBghButtons();

      const assignedCount = staffData.filter((s) => s.Id === 'cb-admin-co' || (s.assignedRole && s.assignedRole !== 'unassigned')).length;
      document.getElementById('stStaff').textContent = staffData.length;
      document.getElementById('stAssigned').textContent = assignedCount;
      document.getElementById('stContracts').textContent = feedJson.summary?.total ?? 0;
      document.getElementById('stPending').textContent = feedJson.summary?.pendingApproval ?? 0;

      renderTable();
    }

    // Event bindings
    document.getElementById('openAdminClmBtn').addEventListener('click', () => launchSso('cb-admin-co'));

    document.getElementById('btnPrincipal').addEventListener('click', async () => {
      await fetch('/portal-api/admin/leadership-status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          principalAvailable: !leadership.principalAvailable,
          updatedBy: 'Admin Trường (Server PHP :8080)'
        })
      });
      await loadAll();
      showToast('Đã cập nhật trạng thái công tác của Hiệu trưởng');
    });

    document.getElementById('btnVice').addEventListener('click', async () => {
      await fetch('/portal-api/admin/leadership-status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vicePrincipalAvailable: !leadership.vicePrincipalAvailable,
          updatedBy: 'Admin Trường (Server PHP :8080)'
        })
      });
      await loadAll();
      showToast('Đã cập nhật trạng thái công tác của Phó Hiệu trưởng');
    });

    document.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderTable();
      });
    });

    document.getElementById('searchInput').addEventListener('input', renderTable);

    document.getElementById('btnSeed').addEventListener('click', async () => {
      await fetch('/portal-api/admin/hr/seed', { method: 'POST' });
      await loadAll();
      showToast('Đã khôi phục danh sách cán bộ mẫu ban đầu');
    });

    document.getElementById('btnClear').addEventListener('click', async () => {
      if (!confirm('Xóa toàn bộ dữ liệu nhân sự tự sinh để nạp dữ liệu thật? (Tài khoản Admin của Cô vẫn được giữ lại)')) return;
      await fetch('/portal-api/admin/hr/clear', { method: 'DELETE' });
      await loadAll();
      showToast('Đã xóa dữ liệu tự sinh trong Kho HR');
    });

    const addModal = document.getElementById('addModal');
    document.getElementById('btnAddStaff').addEventListener('click', () => addModal.classList.add('open'));
    document.getElementById('btnCancelAdd').addEventListener('click', () => addModal.classList.remove('open'));

    document.getElementById('addStaffForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        fullName: document.getElementById('fName').value,
        positionId: document.getElementById('fPos').value,
        degreeId: document.getElementById('fDeg').value,
        unitId: document.getElementById('fUnit').value,
        assignedRole: document.getElementById('fRole').value,
      };
      const resp = await fetch('/portal-api/admin/hr/add-staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await resp.json();
      if (data.success) {
        document.getElementById('fName').value = '';
        addModal.classList.remove('open');
        savedHighlightId = data.staffId;
        await loadAll();
        showToast('Đã thêm cán bộ mới và lưu phân quyền!');
      } else {
        alert(data.message || 'Không thể thêm cán bộ');
      }
    });

    loadAll().catch((err) => {
      document.getElementById('staffTableBody').innerHTML =
        '<tr><td colspan="5" style="text-align:center;padding:28px;color:#b91c1c">Chưa kết nối được CLM API (:4000): ' + err.message + '</td></tr>';
    });
  </script>
</body>
</html>`);
});

app.listen(PHP_PORTAL_PORT, () => {
  console.log(`[PHP School Admin Portal] Running standalone at http://localhost:${PHP_PORTAL_PORT}`);
  console.log(`[PHP School Admin Portal] Connected to CLM Web at ${CLM_WEB_BASE}`);
});
