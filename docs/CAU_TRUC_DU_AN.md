# Hướng dẫn bố cục thư mục

## Frontend
| Nơi đặt | Mục đích |
|---|---|
| src/pages/admin | Tài khoản, quyền, nhật ký tài khoản |
| src/pages/creator | Chọn mẫu, tạo, sửa, theo dõi hợp đồng |
| src/pages/reviewer | Thẩm định |
| src/pages/approver | Phê duyệt |
| src/pages/manager | Quản lý hệ thống, mẫu, thống kê, nghĩa vụ |
| src/pages/partner | Cổng đối tác |
| src/pages/auth, shared | Đăng nhập và trang dùng chung |
| src/components/ui | Button, bảng, modal, trạng thái |
| src/components/layout | Bố cục admin, nghiệp vụ, đối tác |
| src/components/clm | Xem trước A4, mẫu, phiên bản, timeline |
| src/api | Một API client theo nghiệp vụ |
| src/routes, auth, context | Điều hướng, quyền hiển thị, phiên |
| src/types, hooks, utils | Các kiểu và tiện ích dùng chung |

## Backend
```
src/
  app.ts
  server.ts
  config/
  middlewares/
  modules/
    auth/
    accounts/
    permissions/
    templates/
    contracts/
    reviews/
    approvals/
    partners/
    obligations/
    documents/
    notifications/
    reports/
    audit/
  integrations/
    hemis/
    lms/
    sso/
    mail/
  jobs/
  types/
  utils/
```

Ví dụ chức năng tạo hợp đồng: `frontend/src/pages/creator/CreateContractPage.tsx` gọi `frontend/src/api/contractsApi.ts`; API ở `backend/src/modules/contracts/contracts.routes.ts`, sau đó controller, service và repository cùng thư mục. Middleware xác thực, phân quyền và validate được chạy trước controller. Chỉ service quyết định nghiệp vụ; repository chịu trách nhiệm truy vấn CSDL.

## Đối chiếu clm-ued cũ
| Vị trí tham chiếu | Tổ chức mới |
|---|---|
| src/pages/*.tsx | frontend/src/pages/<vai trò>/ |
| src/components/clm, layout, ui | frontend/src/components tương ứng |
| src/api/clmApi.ts | frontend/src/api/<nghiệp vụ>Api.ts |
| src/context/ClmContext.tsx | context/AuthContext + hooks/API theo nghiệp vụ |
| src/types/clm.ts | types/ tách auth, contract, template, workflow |
| server/index.ts | backend/src/app.ts, server.ts, các modules |
| server/seedClmData.ts, scripts/seed-demo-accounts.ts | database/mysql/seeds và backend/scripts |
| external-hr-store, php-lms-portal | backend/src/integrations/hemis, lms, sso; chưa sao chép server riêng |
| AdminTemplatesPage, AdminMatrixPage, ReportsPage | manager (đề xuất khi tách 6 vai trò) |

## Nguyên tắc
- Trang giao diện theo vai trò; API và công thức nghiệp vụ theo chức năng.
- Một nơi định nghĩa mỗi loại dữ liệu và mỗi quy tắc chuyển trạng thái.
- Không tạo 6 dự án frontend riêng; dùng layout và menu phù hợp từng vai trò.
- Không tạo endpoint nghiệp vụ theo kiểu cho phép tất cả rồi ẩn nút.
- Không copy mã mô phỏng tài khoản, token, dữ liệu hoặc hợp đồng từ repo cũ.
