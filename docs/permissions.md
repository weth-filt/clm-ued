# Phân quyền dự kiến

| Vai trò | Phạm vi | Không được làm |
|---|---|---|
| Admin | Tạo/khóa/xóa tài khoản theo chính sách; cấp/thu quyền trong danh mục cho phép; nhật ký tài khoản | Soạn, thẩm định, phê duyệt hay chỉnh hợp đồng |
| Người tạo (creator) | Chọn mẫu, tạo/sửa bản nháp, gửi hồ sơ, theo dõi hợp đồng thuộc phạm vi | Tự duyệt hồ sơ, sửa điều khoản khóa trái quy trình |
| Người thẩm định (reviewer) | Thẩm định hồ sơ được phân công, yêu cầu bổ sung | Phê duyệt thay người có thẩm quyền |
| Người duyệt (approver) | Phê duyệt, trả lại hoặc từ chối hồ sơ thuộc thẩm quyền | Vượt thẩm quyền hoặc đổi vai trò tùy ý |
| Quản lý hệ thống (manager) | Đề xuất: danh mục mẫu, ma trận, theo dõi vận hành và báo cáo trong phạm vi | Tự cấp quyền, tự thực hiện thay người thẩm định/duyệt |
| Đối tác (partner) | Chỉ hợp đồng được mời và các trường được phép qua token/OTP | Xem hợp đồng khác, sửa điều khoản cố định trực tiếp |

Bảng này là định hướng tổ chức thư mục, chưa phải ma trận quyền được phê duyệt. Tách riêng Quản lý hệ thống là yêu cầu mới so với bản clm-ued tham chiếu 5 vai trò. Cần xác nhận quyền chi tiết, phạm vi từng đơn vị, xử lý nhiều vai trò, phê duyệt và lưu trữ trước khi code. Phân quyền bắt buộc ở API và từng đối tượng, không chỉ ẩn menu ở React.
