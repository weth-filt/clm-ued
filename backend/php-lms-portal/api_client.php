<?php
declare(strict_types=1);
define('CLM_API_BASE', getenv('CLM_API_BASE') ?: 'http://127.0.0.1:4000');
define('CLM_WEB_BASE', getenv('CLM_WEB_BASE') ?: 'http://localhost:5173');
function clm_http_request(string $method, string $path, ?array $payload = null, array $extraHeaders = []): array {
    $ch = curl_init(rtrim(CLM_API_BASE, '/') . $path);
    $headers = array_merge(['Accept: application/json', 'Content-Type: application/json'], $extraHeaders);
    curl_setopt_array($ch, [CURLOPT_CUSTOMREQUEST => $method, CURLOPT_RETURNTRANSFER => true, CURLOPT_HTTPHEADER => $headers, CURLOPT_TIMEOUT => 12]);
    if ($payload !== null) curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload, JSON_UNESCAPED_UNICODE));
    $raw = curl_exec($ch); $status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    $data = is_string($raw) ? json_decode($raw, true) : null;
    return ['status' => $status ?: 502, 'data' => is_array($data) ? $data : ['success'=>false,'message'=>'Không kết nối được CLM API.']];
}
