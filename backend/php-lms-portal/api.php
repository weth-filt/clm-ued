<?php
declare(strict_types=1);
require_once __DIR__ . '/api_client.php';
header('Content-Type: application/json; charset=UTF-8');
$path = (string) ($_GET['path'] ?? '');
if (!preg_match('~^/(?:auth/(?:login|logout)|admin/accounts(?:/[a-zA-Z0-9_-]+(?:/permission)?)?)$~D', $path)) {
    http_response_code(404); echo json_encode(['message'=>'Không tìm thấy API.']); exit;
}
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$headers = [];
if (!empty($_SERVER['HTTP_AUTHORIZATION'])) $headers[] = 'Authorization: ' . $_SERVER['HTTP_AUTHORIZATION'];
$payload = in_array($method, ['GET','HEAD'], true) ? null : json_decode(file_get_contents('php://input'), true);
$result = clm_http_request($method, '/api' . $path, is_array($payload) ? $payload : null, $headers);
http_response_code($result['status']);
echo json_encode($result['data'], JSON_UNESCAPED_UNICODE);
