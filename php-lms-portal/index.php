<?php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/api_client.php';

$flash = null;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['assign_staff_id'], $_POST['assigned_role'])) {
    $res = clm_assign_staff_role((string) $_POST['assign_staff_id'], (string) $_POST['assigned_role']);
    $flash = !empty($res['success'])
        ? 'Đã cập nhật phân quyền thành công!'
        : ('Lỗi: ' . ($res['message'] ?? 'Không thể lưu phân quyền'));
}

$staffData = clm_get_staff_list();
$feedData = clm_get_contracts_feed();

$staffList = $staffData['staff'] ?? [];
if (!empty($staffData['fallbackAdmin'])) {
    $hasAdmin = false;
    foreach ($staffList as $item) {
        if (($item['Id'] ?? '') === $staffData['fallbackAdmin']['Id']) {
            $hasAdmin = true;
            break;
        }
    }
    if (!$hasAdmin) {
        array_unshift($staffList, $staffData['fallbackAdmin']);
    }
}
$summary = $feedData['summary'] ?? ['total' => 0, 'pendingApproval' => 0];
?>
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Server Trường (PHP 8) — Admin Quản lý Nhân sự &amp; Phân quyền Hợp đồng</title>
  <style>
    body { margin:0; font-family: system-ui, -apple-system, sans-serif; background:#f8fafc; color:#0f172a; }
    .topbar { position:sticky; top:0; background:#fff; border-bottom:1px solid #e2e8f0; padding:12px 24px; display:flex; justify-content:space-between; align-items:center; }
    .wrap { max-width:1220px; margin:20px auto; padding:0 16px; }
    .card { background:#fff; border:1px solid #e2e8f0; border-radius:14px; overflow:hidden; }
    .btn { padding:8px 14px; border:0; border-radius:8px; background:#1e3a8a; color:#fff; font-weight:600; font-size:12.5px; cursor:pointer; text-decoration:none; display:inline-block; }
    .btn-outline { background:#fff; color:#0f172a; border:1px solid #cbd5e1; }
    select { padding:7px 10px; border-radius:8px; border:1px solid #cbd5e1; font-weight:600; font-size:12.5px; }
    table { width:100%; border-collapse:collapse; font-size:13px; }
    th, td { padding:12px 14px; border-bottom:1px solid #e2e8f0; text-align:left; }
    th { background:#f8fafc; font-size:11.5px; text-transform:uppercase; color:#475569; }
    .pill { background:#ecfdf5; color:#065f46; border:1px solid #a7f3d0; padding:4px 10px; border-radius:999px; font-size:12px; font-weight:600; }
    .flash { margin-bottom:14px; padding:10px 14px; border-radius:10px; background:#ecfdf5; border:1px solid #6ee7b7; color:#065f46; font-size:13px; font-weight:600; }
  </style>
</head>
<body>
  <header class="topbar">
    <div><strong>Server Trường (PHP 8)</strong> • Quản trị Nhân sự &amp; Phân quyền CLM</div>
    <div style="display:flex;align-items:center;gap:10px">
      <span class="pill">Phiên: Admin Trường (Cô)</span>
      <a class="btn" href="<?= htmlspecialchars(CLM_WEB_BASE) ?>/login" target="_blank">Mở Web Hợp đồng (localhost:5173) &nearr;</a>
    </div>
  </header>

  <main class="wrap">
    <?php if ($flash): ?>
      <div class="flash"><?= htmlspecialchars($flash) ?></div>
    <?php endif; ?>

    <section class="card">
      <div style="padding:16px 18px;border-bottom:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center">
        <strong>Danh mục Vị trí, Cán bộ, Hiệu trưởng... &amp; Phân quyền trực tiếp (<?= count($staffList) ?> nhân sự)</strong>
        <span style="font-size:12.5px;color:#475569">Tổng HĐ: <b><?= (int) $summary['total'] ?></b> | Chờ BGH duyệt: <b><?= (int) $summary['pendingApproval'] ?></b></span>
      </div>
      <table>
        <thead>
          <tr>
            <th>Cán bộ</th>
            <th>Vị trí / Chức vụ</th>
            <th>Đơn vị</th>
            <th>Phân quyền trên Web Hợp đồng</th>
            <th style="text-align:right">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          <?php foreach ($staffList as $st): ?>
            <?php $role = (string) ($st['assignedRole'] ?? 'creator'); ?>
            <tr>
              <td>
                <strong><?= htmlspecialchars((string) ($st['displayName'] ?? $st['Id'])) ?></strong>
                <div style="font-size:11.5px;color:#64748b"><?= htmlspecialchars((string) ($st['MA_CAN_BO'] ?? '')) ?></div>
              </td>
              <td><?= htmlspecialchars((string) ($st['positionLabel'] ?? 'Cán bộ')) ?> (<?= htmlspecialchars((string) ($st['degreeLabel'] ?? '')) ?>)</td>
              <td><?= htmlspecialchars((string) ($st['unitName'] ?? '')) ?></td>
              <td>
                <?php if (($st['Id'] ?? '') === 'cb-admin-co'): ?>
                  <span class="pill">Admin Trường (Cố định)</span>
                <?php else: ?>
                  <form method="post" style="margin:0;display:inline-flex;gap:6px">
                    <input type="hidden" name="assign_staff_id" value="<?= htmlspecialchars((string) $st['Id']) ?>" />
                    <select name="assigned_role" onchange="this.form.submit()">
                      <option value="unassigned" <?= $role === 'unassigned' ? 'selected' : '' ?>>Chưa cấp quyền</option>
                      <option value="creator" <?= $role === 'creator' ? 'selected' : '' ?>>Người tạo — Soạn thảo HĐ</option>
                      <option value="reviewer" <?= $role === 'reviewer' ? 'selected' : '' ?>>Thẩm định — Pháp chế / KH-TC</option>
                      <option value="approver" <?= $role === 'approver' ? 'selected' : '' ?>>Người duyệt — Ban Giám hiệu</option>
                      <option value="admin" <?= $role === 'admin' ? 'selected' : '' ?>>Quản trị — Admin CLM</option>
                    </select>
                  </form>
                <?php endif; ?>
              </td>
              <td style="text-align:right">
                <?php if ($role !== 'unassigned'): ?>
                  <form method="post" action="sso_redirect.php" style="margin:0">
                    <input type="hidden" name="staff_id" value="<?= htmlspecialchars((string) $st['Id']) ?>" />
                    <button class="btn btn-outline" type="submit">Đăng nhập CLM &nearr;</button>
                  </form>
                <?php else: ?>
                  <span style="font-size:12px;color:#94a3b8">Chưa cấp quyền</span>
                <?php endif; ?>
              </td>
            </tr>
          <?php endforeach; ?>
        </tbody>
      </table>
    </section>
  </main>
</body>
</html>
