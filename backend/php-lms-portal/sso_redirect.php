<?php
declare(strict_types=1);
session_start();
require_once __DIR__ . '/api_client.php';
// Integrator: populate staff_id only after successful authentication on the real LMS.
// Do not read a caller-supplied staff_id from GET or POST.
$staffId = (string) ($_SESSION['staff_id'] ?? '');
$key = getenv('CLM_LMS_SERVICE_KEY') ?: '';
if ($staffId === '' || $key === '') {
    http_response_code(403); echo 'Cần phiên đăng nhập LMS đã xác thực và cấu hình khóa tích hợp.'; exit;
}
$r = clm_http_request('POST', '/api/sso/launch-token', ['staffId'=>$staffId,'source'=>'php-school-server'], ['X-CLM-LMS-Key: ' . $key]);
if (empty($r['data']['ssoToken'])) {
    http_response_code($r['status']); echo htmlspecialchars((string)($r['data']['message'] ?? 'Không thể mở CLM.'), ENT_QUOTES, 'UTF-8'); exit;
}
header('Location: ' . rtrim(CLM_WEB_BASE, '/') . '/?sso_token=' . urlencode((string)$r['data']['ssoToken']), true, 302);
exit;
