<?php
declare(strict_types=1);

/**
 * CLM-UED API Client for School Server (PHP 8+)
 * Ket noi 2 chieu giua Server Truong (PHP :8080) va Web Hop dong CLM-UED (:5173 / API :4000).
 */

define('CLM_API_BASE', getenv('CLM_API_BASE') ?: 'http://127.0.0.1:4000');
define('CLM_WEB_BASE', getenv('CLM_WEB_BASE') ?: 'http://localhost:5173');

function clm_http_request(string $method, string $path, ?array $payload = null, array $extraHeaders = []): array
{
    $url = rtrim(CLM_API_BASE, '/') . $path;
    $ch = curl_init($url);
    $headers = array_merge([
        'Accept: application/json',
        'x-clm-role: admin',
        'x-clm-role-locked: true',
        'x-clm-actor-id: cb-admin-co',
    ], $extraHeaders);

    if ($payload !== null) {
        $headers[] = 'Content-Type: application/json';
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload, JSON_UNESCAPED_UNICODE));
    }

    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST => strtoupper($method),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_HTTPHEADER => $headers,
        CURLOPT_TIMEOUT => 8,
    ]);

    $raw = curl_exec($ch);
    $err = curl_error($ch);
    $code = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($raw === false) {
        return ['success' => false, 'status' => 500, 'message' => 'CURL Error: ' . $err];
    }

    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        return ['success' => false, 'status' => $code, 'message' => 'Invalid JSON from CLM API'];
    }
    $decoded['_httpStatus'] = $code;
    return $decoded;
}

function clm_get_staff_list(): array
{
    return clm_http_request('GET', '/api/hr/proxy-staff');
}

function clm_get_contracts_feed(): array
{
    return clm_http_request('GET', '/api/lms/contracts-feed');
}

function clm_assign_staff_role(string $staffId, string $assignedRole): array
{
    return clm_http_request('PATCH', '/api/admin/role-assignments/' . rawurlencode($staffId), [
        'assignedRole' => $assignedRole,
        'roleLocked' => true,
        'assignedBy' => 'Admin Trường (PHP 8 Server)',
    ]);
}

function clm_create_sso_launch(string $staffId): array
{
    return clm_http_request('POST', '/api/sso/launch-token', [
        'staffId' => $staffId,
        'source' => 'php-school-server',
    ]);
}
