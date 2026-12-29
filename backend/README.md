# Backend CLM – UED

Mỗi thư mục `src/modules/<nghiệp-vụ>/` sở hữu route, controller, service và repository (nếu có dữ liệu riêng). Middleware dùng chung ở `src/middlewares/`.

Luồng xử lý: route → xác thực → phân quyền/phạm vi → validate → controller → service → repository → CSDL.

Hiện chỉ có API `GET /api/health`. Chưa triển khai xác thực hoặc kết nối CSDL. Không expose API nghiệp vụ trước khi có phân quyền phía server.
