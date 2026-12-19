<?php
declare(strict_types=1);
require_once __DIR__ . '/api_client.php';

$staffId = trim((string) ($_POST['staff_id'] ?? $_GET['staff_id'] ?? ''));
if ($staffId === '') {
    http_response_code(400);
    echo 'Thieu ma can bo (staff_id) tu phien LMS.';
    exit;
}

$resp = clm_create_sso_launch($staffId);
if (empty($resp['success']) || empty($resp['ssoToken'])) {
    http_response_code(502);
    echo 'Khong the tao SSO token sang CLM-UED: ' . htmlspecialchars((string) ($resp['message'] ?? 'Unknown error'));
    exit;
}

$targetUrl = rtrim(CLM_WEB_BASE, '/') . '/?sso_token=' . urlencode((string) $resp['ssoToken']);
header('Location: ' . $targetUrl, true, 302);
exit;
