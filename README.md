# CLM – UED • Hệ thống Quản lý Vòng đời Hợp đồng & Cổng Phân quyền Trường

Hệ thống quản lý vòng đời hợp đồng (**Contract Lifecycle Management – CLM**) kết hợp mô hình **Server Trường (Admin Phân quyền Nhân sự)** và **Kho Nhân sự độc lập chuẩn HEMIS V2.0**.

> **Bảo mật dữ liệu mẫu:** Toàn bộ 03 mẫu hợp đồng và danh sách cán bộ/đối tác mẫu trong kho mã nguồn công khai này đã được **ẩn danh hoàn toàn** (không chứa tên riêng, CCCD, số điện thoại, số tài khoản hay thông tin định danh thật).

---

## 1. Tính năng nổi bật

- **Tách biệt 2 không gian (Server Trường & Web Hợp đồng):**
  - **Server Trường (Admin Phân quyền):** Hiển thị danh mục Hiệu trưởng, Phó Hiệu trưởng, Trưởng phòng, Trưởng khoa, Giảng viên, Chuyên viên. Admin chọn quyền ngay trên bảng (`Người tạo`, `Thẩm định`, `Người duyệt`, `Admin`, `Chưa cấp quyền`) và bật/tắt trạng thái công tác **Có mặt / Vắng mặt** của Ban Giám hiệu.
  - **Web Quản lý Hợp đồng:** Người nào đã được Admin phân quyền bấm **Đăng nhập** sẽ vào thẳng đúng không gian vai trò đảm nhiệm và tự động khóa chuyển sang chức năng của vai trò khác.
- **03 Mẫu hợp đồng chuẩn (đã ẩn danh PII) + Hợp đồng theo mẫu đối tác:**
  1. `MAU-01-HDLD` — Hợp đồng lao động thực hiện công việc chuyên môn, nghiệp vụ.
  2. `MAU-02-HDTG` — Hợp đồng thỉnh giảng (theo bộ biểu mẫu quy trình `B01.QT.TC-01` .. `B07.QT.TC-01`).
  3. `MAU-03-HDKT` — Hợp đồng kinh tế (Cung cấp dịch vụ / Phần mềm CNTT kèm Phụ lục 1 & 2).
- **Quy trình 8 trạng thái & Quản trị rủi ro:**
  - Khóa cứng điều khoản pháp lý cố định; hỗ trợ gửi & xử lý **Đề nghị ngoại lệ** (tự động nâng phiên bản `v1.x` và đối chiếu thay đổi).
  - **Cổng Đối tác / Bên B:** Xác thực bằng `Token` + mã `OTP 6 chữ số` không cần tài khoản nội bộ.
  - **Quy tắc ủy quyền khi BGH vắng mặt:** Hiệu trưởng vắng → Phó Hiệu trưởng ký thay; cả hai vắng → hồ sơ giữ trạng thái *Đang chờ phê duyệt*.
  - **Đồng bộ chuẩn HEMIS V2.0:** Hỗ trợ đồng bộ JSON `db3` và ký số XML `<DuLieuKySo>` qua `db16`.

---

## 2. Trải nghiệm trên bản Deploy Vercel (Dành cho các thành viên nhóm)

Khi mở đường dẫn công khai trên Vercel:
- **Trang Sơ đồ Kiến trúc 3D/2D & Tiến trình Nối tiếp (01 ➔ 08):** `/architecture`
- **Trang Web Hợp đồng (Đăng nhập theo vai trò):** `/login`
- **Trang Server Trường (Admin Phân quyền & Bật/tắt BGH vắng mặt):** `/school-portal` (hoặc bấm nút **Server Trường – Admin Phân quyền** ở góc phải thanh công cụ trên cùng).
- Dữ liệu thao tác trên bản Vercel được đồng bộ tức thời giữa các tab trình duyệt (`localStorage` cross-tab sync).

---

## 3. Chạy đầy đủ 2 Server Local trên máy (Development)

Yêu cầu: **Node.js >= 20**.

```powershell
# 1. Cài đặt thư viện
npm.cmd install

# 2. Chạy đồng thời Server Trường (:8080), Web Hợp đồng (:5173), Core API (:4000) và Kho HR HEMIS (:4001)
npm.cmd run dev:all
```

Sau khi chạy lệnh `npm.cmd run dev:all`:
- **Local 1 — Server Trường (PHP Portal Admin Phân quyền):** http://localhost:8080
- **Local 2 — Web Quản lý Hợp đồng CLM-UED:** http://localhost:5173
- **CLM Core API:** http://127.0.0.1:4000
- **Kho Nhân sự Độc lập (HEMIS V2.0):** http://127.0.0.1:4001

Kiểm tra build production trước khi đẩy code:

```powershell
npm.cmd run build
```
