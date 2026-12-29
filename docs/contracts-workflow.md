# Quy trình hợp đồng

Tham khảo các trạng thái trong clm-ued: draft, waiting_partner, pending_review, needs_revision, pending_approval, approved, signed, in_progress, rejected, liquidated.

Luồng dự kiến: chọn mẫu → soạn bản nháp → gửi đối tác nếu áp dụng → thẩm định → phê duyệt → ký → theo dõi thực hiện → thanh lý. Yêu cầu sửa/bổ sung phải giữ lịch sử, phiên bản và điều khoản khóa. Luồng chính xác và quyền chuyển từng trạng thái cần xác nhận trước khi lập trình.

## Mẫu hợp đồng
Bản mã nguồn tham chiếu có 3 mẫu chuẩn:
1. Hợp đồng lao động thực hiện công việc chuyên môn, nghiệp vụ.
2. Hợp đồng thỉnh giảng.
3. Hợp đồng kinh tế.

Yêu cầu mới có 5 mẫu; bổ sung 2 mẫu còn lại khi nhận tài liệu chính xác. Không tự tạo điều khoản pháp lý hoặc mẫu tài liệu giả. Có nhánh hợp đồng theo mẫu đối tác nếu quy trình cho phép.
