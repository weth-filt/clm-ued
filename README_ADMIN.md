# CLM-UED — Bản cập nhật quản trị tài khoản v2
## Cách áp dụng (Windows)
Có thể giải nén bản đầy đủ ra thư mục mới để thử, hoặc sao lưu dự án cũ rồi chép **các file trong bản chỉ chứa file sửa** vào đúng đường dẫn trong D:\clm-ued.
Không ghi đè thư mục .git, node_modules, server/data hoặc external-hr-store/data đang có.
Bản nén không chứa dữ liệu runtime hay mật khẩu thử nghiệm.

Trong PowerShell (terminal tại thư mục dự án):
```powershell
npm ci
$env:CLM_ADMIN_USERNAME = "admin"
$env:CLM_ADMIN_PASSWORD = Read-Host "Nhập mật khẩu Admin (tối thiểu 12 ký tự)"
npm run dev:all
```
Cấu hình môi trường tồn tại trong terminal hiện tại; cần đặt lại sau khi mở terminal mới. Không commit mật khẩu thật.
Mở http://localhost:8080/ (hoặc http://localhost:5173/php-lms).
Đăng nhập bằng username đã cấu hình và mật khẩu vừa nhập.

Nếu dùng CMD thay PowerShell, đặt CLM_ADMIN_USERNAME và CLM_ADMIN_PASSWORD bằng lệnh set trước khi chạy npm run dev:all. Không dùng mật khẩu mẫu công khai.
Nếu chạy PHP 8 thật: thay vì chạy dev:php, giữ HR, API và frontend đang hoạt động, chạy `php -S 127.0.0.1:8080 -t php-lms-portal` (yêu cầu PHP cURL).

## Cách sử dụng
- 3 mục: Quản lý tài khoản, Phân quyền, Lịch sử cấp quyền.
- Khi tạo tài khoản CLM (mật khẩu tối thiểu 12 ký tự), chọn một trong 5 vai trò nghiệp vụ hoặc Chưa cấp quyền; không có Admin. Quyền cơ bản tự hiển thị và được cấp ngay. Chọn thêm quyền tùy chọn và phạm vi nếu cần.
- Tài khoản gốc không thể bị khóa, xóa hoặc thu hồi quyền trong bảng.
- Sửa tài khoản HR có sẵn để tạo thông tin xác thực CLM và đặt mật khẩu; không ghi đè dữ liệu nhân sự nguồn.
- Tài khoản cấp quyền đăng nhập frontend http://localhost:5173/login bằng username và mật khẩu. Quyền bị thay đổi/thu hồi sẽ làm mất hiệu lực token.
- Xóa thực hiện xóa mềm trên lớp tài khoản CLM.
- Các tài khoản chưa cấu hình mật khẩu cần được Admin sửa và cấp mật khẩu trước khi đăng nhập CLM trực tiếp. Chế độ an toàn không đăng nhập bằng cách chọn nhanh tên cán bộ.
- Người quản lý hệ thống (manager) sử dụng route /manager/templates và /manager/approval-matrix thay vì /admin/templates /admin/approval-matrix.

## Bổ sung v2: quyền mặc định và quyền bổ sung
- Giữ nguyên quyền cơ bản của vai trò: không phải tích từng quyền và không thể bỏ tích. Muốn đổi vai trò/thu hồi, dùng chức năng phân quyền.
- Quyền bổ sung mặc định không được cấp, Admin chọn từng mục; không thể cấp quyền thuộc vai trò khác, tự nâng lên Admin, hoặc vượt phạm vi đơn vị/loại hợp đồng.
- Mặc định phạm vi khi cấp vai trò nội bộ là đơn vị của tài khoản và tất cả loại hợp đồng đang có; Admin có thể thay đổi trước khi lưu. Đối tác chỉ có hồ sơ được mời, không áp dụng phạm vi khoa/phòng chung.
- Tài khoản cũ giữ vai trò hiện hữu; chưa có trường extraPermissions thì không có quyền bổ sung. Thay đổi quyền làm token cũ mất hiệu lực.
- Các quyền bổ sung đề xuất theo kịch bản và chức năng hiện có, cần xác nhận nghiệp vụ trước triển khai thật:

| Vai trò | Quyền cơ bản | Quyền bổ sung (tùy chọn) |
|---|---|---|
| Người tạo | Tạo/sửa nháp, mời đối tác, đề nghị ngoại lệ, gửi thẩm định, theo dõi | Thêm mốc nghĩa vụ, ghi nhận hoàn tất mốc |
| Người thẩm định | Đọc, rà soát, xử lý ngoại lệ, trả hoặc chuyển duyệt | Xem mốc nghĩa vụ (chỉ đọc) |
| Người duyệt | Đọc, phê duyệt hoặc từ chối | Báo cáo, xem mốc nghĩa vụ, đồng bộ HEMIS |
| Người quản lý hệ thống | Cấu hình mẫu và luồng phê duyệt, không quản lý tài khoản | Xóa mẫu trong phạm vi được cấp |
| Đối tác | Xem hồ sơ được mời, điền trường được phép, đề nghị ngoại lệ, theo dõi | Không có quyền mở rộng |

Danh mục quyền tập trung ở `src/auth/permissions.ts`. `extraPermissions` được lưu qua API và kiểm tra ở backend đối với thao tác bổ sung; tuyến báo cáo/mốc nghĩa vụ cũng được kiểm tra ở giao diện. Không dùng bảng quyền hiển thị làm thay thế cho xác thực backend.

## File thay đổi
| File | Thay đổi |
|---|---|
| php-lms-portal/server.ts | Cổng Admin TypeScript, giới hạn proxy và không giả mạo header Admin |
| php-lms-portal/index.php | Render chung giao diện PHP |
| php-lms-portal/api_client.php, api.php | Proxy API phân quyền có Authorization |
| php-lms-portal/sso_redirect.php | SSO dựa trên phiên LMS đã xác thực, không tự nhận mã cán bộ do caller gửi |
| php-lms-portal/admin.html, admin.css, admin.js | Login, bảng, lọc, phân trang, tạo/sửa tài khoản, modal cấp/thu hồi quyền, xác nhận, lịch sử |
| server/adminAccounts.ts | API tài khoản, mã hóa băm scrypt, session, phạm vi, nhật ký |
| server/index.ts | Tích hợp API, bootstrap theo xác thực, SSO, chặn quyền cũ, scope hợp đồng |
| server/seedClmData.ts | Kiểu trạng thái dữ liệu bổ sung, tương thích file JSON cũ |
| src/types/clm.ts, dynamic.ts | Vai trò manager, tài khoản, phạm vi quyền |
| src/mock/data.ts | Metadata vai trò, route mặc định |
| src/api/clmApi.ts, src/context/ClmContext.tsx | Đăng nhập xác thực, token, làm mới phiên |
| src/pages/LoginPage.tsx | Đăng nhập tài khoản cấp quyền, không chọn nhanh Admin/manager |
| src/pages/SchoolPortalPage.tsx | Chuyển đến cổng Admin chung |
| src/pages/admin/AdminPortalPage.tsx, AdminUsersPage.tsx, AdminOverviewPage.tsx, AdminAuditLogPage.tsx | Dùng chung cổng Admin, tránh nhân bản giao diện |
| src/pages/admin/AdminTemplatesPage.tsx | Đổi mô tả vai trò quản lý nghiệp vụ |
| src/App.tsx, src/components/layout/AppShell.tsx | Route, menu riêng theo vai trò |
| scripts/test-admin.py | Kiểm thử API quản trị với dữ liệu riêng biệt |

CSS chung của React (src/index.css), modal chung React, HR store và seed HR không bị chỉnh vì giao diện Admin có CSS/modal riêng; giữ các module không liên quan. Mã nghiệp vụ hợp đồng và các mẫu vẫn được giữ. Các API Admin cũ bên server bị vô hiệu hóa nhằm tránh đường quản trị thay thế. API tài khoản mới: GET/POST /api/admin/accounts, PATCH /api/admin/accounts/:id, PATCH /api/admin/accounts/:id/permission.

## Xác thực, demo và tích hợp
- Mặc định API từ chối thao tác nghiệp vụ nếu không có token, không tin tưởng header role của Admin. Mật khẩu root được đọc từ môi trường; người dùng nội bộ lưu hash scrypt có salt; phiên token lưu trong RAM và hết hạn sau 8 giờ.
- API đăng nhập mẫu cũ chỉ có thể bật khi đặt CLM_ALLOW_LEGACY_DEMO=1 cho **demo cục bộ, dữ liệu giả**, không dùng với dữ liệu thật. Không bật trong triển khai thực.
- SSO thực: thiết lập cùng khóa CLM_LMS_SERVICE_KEY cho backend và LMS PHP. LMS phải xác thực người dùng và đặt staff_id trong session trước khi gọi sso_redirect.php. Không có tích hợp LMS thật trong ZIP, nên cần kiểm thử tại trường. Tài khoản quản lý mới dùng đăng nhập có mật khẩu.
- Phạm vi quyền theo loại hợp đồng và đơn vị được kiểm tra cho luồng backend chính. Quyền đối tác có sẵn cổng OTP; việc liên kết đối tác mới với hợp đồng cụ thể cần hoàn thiện theo định danh thực. Không tự cấp quyền đọc hợp đồng cho đối tác mới.
- Cần rà soát nghiệp vụ từng bước chuyển trạng thái, tất cả endpoint phụ, dữ liệu/nhật ký, lưu phiên phù hợp và HTTPS trước triển khai production. Hệ thống HR mẫu không phải hệ thống xác thực production.
- Logo UED được lấy từ ảnh do người dùng cung cấp: php-lms-portal/ued-logo.webp. Dùng chung trên cổng Admin và trang đăng nhập.

## Kiểm thử
```powershell
npm run build
npm run typecheck
python scripts/test-admin.py
```
Test tự tạo HR và CLM test state trong thư mục tạm, không đụng dữ liệu đang có. Có thể bật CLM_TEST_BROWSER=1 để thử UI bằng Playwright Python và Chromium (cần cài riêng); có thể đặt CHROMIUM_PATH trỏ tới trình duyệt.
Đã chạy build và test API v2 thành công, gồm 5 vai trò khi tạo tài khoản, từ chối Admin/quyền chéo vai trò, cấp và thu hồi quyền bổ sung, hiệu lực phiên và logo. node --check admin.js đạt. Không chạy PHP thật do môi trường chưa cài PHP. Test UI qua Chromium không chạy được vì thiếu binary trình duyệt; cần mở giao diện kiểm tra tại máy Windows.
