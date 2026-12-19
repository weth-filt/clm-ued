# Cổng LMS Trường (PHP 8) – Module Tích hợp CLM-UED

Thư mục này chứa mã nguồn **PHP 8 thuần** để nhúng trực tiếp vào Web Quản lý Học tập (LMS) của Trường Đại học Sư phạm – Đại học Đà Nẵng, liên kết 2 chiều qua REST API với hệ thống `CLM-UED`:

- `api_client.php`: Helper cURL gọi `/api/hr/proxy-staff`, `/api/lms/contracts-feed` và `/api/sso/launch-token`.
- `index.php`: Giao diện LMS Giảng viên / Admin hiển thị cục **Quản lý Hợp đồng (CLM-UED)** và số liệu hợp đồng real-time từ API.
- `sso_redirect.php`: Endpoint khi giảng viên/cô Admin bấm vào module Hợp đồng trên LMS PHP -> xin `ssoToken` -> chuyển hướng sang `CLM-UED` với vai trò đã được Admin phân bổ và **khóa cứng**.

## Chạy thử bằng PHP built-in server (nếu máy cài PHP 8+)
```powershell
php -S 127.0.0.1:8080 -t d:\CLM-UED\php-lms-portal
```

## Chạy mô phỏng trực tiếp không cần cài PHP
Khi chạy `npm.cmd run dev:all`, truy cập ngay đường dẫn:
`http://localhost:5173/php-lms`
