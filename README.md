# HỆ THỐNG QUẢN LÝ VÒNG ĐỜI HỢP ĐỒNG HỢP NHẤT (CLM – UED)

Hệ thống Quản lý Hợp đồng cho Trường Đại học Sư phạm – Đại học Đà Nẵng (UED), được tổ chức thành các thư mục riêng biệt cho nhóm phát triển nhưng **liên kết hoàn chỉnh thành 1 ứng dụng Web thống nhất và khởi chạy chung bằng 1 lệnh duy nhất**.

---

## 1. Cấu trúc thư mục dự án (Giữ nguyên phân tách module cho nhóm)

```text
CLM-UED/
├── frontend/                 # Ứng dụng Web React + TypeScript + Vite (:5173) cho toàn bộ 6 vai trò
├── backend/                  # Máy chủ API & các dịch vụ tích hợp
│   ├── src/                  # CLM Core REST API & Quản trị RBAC (:4000)
│   ├── external-hr-store/    # Kho dữ liệu Nhân sự & Đơn vị độc lập chuẩn HEMIS V2.0 (:4001)
│   └── php-lms-portal/       # Cổng Quản trị Trường mô phỏng PHP độc lập (:8080)
├── database/                 # Tài liệu thiết kế lược đồ CSDL, migration & seed
├── docs/                     # Đặc tả API, ma trận phân quyền RBAC, quy trình & sơ đồ
├── scripts/                  # Trình điều phối chạy chung (dev-all.mjs) & đóng gói (build-web.mjs)
└── package.json              # Lệnh chạy hợp nhất tại thư mục gốc
```

---

## 2. Chạy toàn bộ hệ thống bằng 1 lệnh duy nhất

Mở Terminal tại thư mục gốc `CLM-UED` và chạy:

```bash
npm run dev
```

*(Lần đầu chạy, hệ thống tự động kiểm tra và cài đặt thư viện cho cả `backend/` và `frontend/` nếu chưa có, sau đó bật đồng thời cả 4 tiến trình trong cùng 1 cửa sổ Terminal)*:

- **Ứng dụng Web Hợp nhất (6 Vai trò):** `http://localhost:5173`
- **CLM Core API:** `http://localhost:4000/api/health`
- **Kho Nhân sự HEMIS V2.0:** `http://localhost:4001/api/hr/health`
- **Cổng Quản trị Trường độc lập (PHP Sim):** `http://localhost:8080`

Kiểm tra đóng gói Production toàn dự án:

```bash
npm run build
```

---

## 3. Danh sách Tài khoản Mẫu cho 6 Phân hệ Vai trò

Tại trang đăng nhập hợp nhất `http://localhost:5173/login`, bạn có thể nhập tài khoản hoặc bấm **"Vào ngay →"** trên từng thẻ vai trò:

| Phân hệ Vai trò | Đường dẫn | Tên đăng nhập | Mật khẩu mặc định |
| :--- | :--- | :--- | :--- |
| **1. Quản trị viên (Admin Trường)** | `/admin` | `admin` | `UED@Admin2026` |
| **2. Người tạo hợp đồng** | `/creator` | `nguoi-tao-a.demo` | `UED@Demo2026!` |
| **3. Người thẩm định hợp đồng** | `/reviewer` | `phapche.demo` | `UED@Demo2026!` |
| **4. Người phê duyệt (BGH)** | `/approver` | `hieutruong.demo` | `UED@Demo2026!` |
| **5. Người quản lý hệ thống** | `/manager` | `quanly.demo` | `UED@Demo2026!` |
| **6. Đối tác bên ngoài** | `/partner` | `doitac.demo` *(hoặc OTP)* | `UED@Demo2026!` |
