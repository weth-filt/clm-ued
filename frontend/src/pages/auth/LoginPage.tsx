import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import logo from "../../assets/logos/logo.jpg";
import Card from "../../components/ui/Card";
import { DEMO_ACCOUNTS } from "../../context/AuthContext";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_HOME, type UserRole } from "../../constants/roles";

import "../../styles/login-portal.css";

const ROLE_BADGE_CLASS: Record<UserRole, string> = {
  admin: "ui-badge ui-badge-red",
  creator: "ui-badge ui-badge-blue",
  reviewer: "ui-badge ui-badge-yellow",
  approver: "ui-badge ui-badge-green",
  manager: "ui-badge ui-badge-blue",
  partner: "ui-badge ui-badge-gray",
};

export default function LoginPage() {
  const {
    user,
    demoMode,
    backendOnline,
    isLocalHost,
    loginWithCredentials,
    loginQuickDemo,
  } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("UED@Admin2026");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await loginWithCredentials(username, password);
      navigate(ROLE_HOME[loggedIn.role], { replace: true });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickEnter(presetKey: string) {
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await loginQuickDemo(presetKey);
      navigate(ROLE_HOME[loggedIn.role], { replace: true });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Không thể chuyển nhanh phân hệ.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className='clm-login-shell'>
      <header className='clm-login-banner'>
        <div className='clm-login-brand'>
          <img
            src={logo}
            alt='Logo Trường Đại học Sư phạm – Đại học Đà Nẵng'
            className='clm-login-logo'
          />
          <div className='clm-login-brand-text'>
            <span>ĐẠI HỌC ĐÀ NẴNG</span>
            <strong>TRƯỜNG ĐẠI HỌC SƯ PHẠM</strong>
            <small>
              HỆ THỐNG QUẢN LÝ VÒNG ĐỜI HỢP ĐỒNG HỢP NHẤT (CLM – UED)
            </small>
          </div>
        </div>

        <div className='clm-login-status-box'>
          <span className='clm-login-status-pill'>
            <span
              className={`clm-login-status-dot ${
                backendOnline === false ? "offline" : ""
              }`}
            />
            {backendOnline === true ?
              "Đã kết nối Backend API (:4000) & Kho Nhân sự HEMIS (:4001)"
            : backendOnline === false ?
              "Chế độ Cloud Demo độc lập (Dữ liệu mẫu tương tác)"
            : "Đang kiểm tra kết nối máy chủ..."}
          </span>
          <small style={{ color: "#dbeafe", fontSize: 12 }}>
            Cổng đăng nhập tập trung tự động điều hướng theo đúng vai trò
          </small>
        </div>
      </header>

      <div className='clm-login-subbar'>
        <span>
          Một ứng dụng Web thống nhất cho cả <strong>6 vai trò</strong>: Admin ·
          Người tạo · Người thẩm định · Người duyệt · Quản lý hệ thống · Đối tác
        </span>

        <div className='clm-login-subbar-links'>
          <Link to='/partner/verify'>Cổng xác thực OTP Đối tác →</Link>
          {isLocalHost && (
            <a
              href='http://localhost:8080'
              target='_blank'
              rel='noreferrer'>
              Cổng Quản trị Trường độc lập (:8080) ↗
            </a>
          )}
        </div>
      </div>

      <main className='clm-login-grid'>
        <Card variant='shared' title='Đăng nhập tài khoản CLM – UED'>
          {error && (
            <div className='clm-login-error' role='alert'>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className='ui-form-field'>
              <label htmlFor='clm-username'>
                Tên đăng nhập / Email / Mã cán bộ{" "}
                <span className='ui-required'>*</span>
              </label>
              <input
                id='clm-username'
                className='ui-input'
                type='text'
                autoComplete='username'
                placeholder='Ví dụ: admin hoặc nguoi-tao-a.demo'
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className='ui-form-field'>
              <label htmlFor='clm-password'>
                Mật khẩu <span className='ui-required'>*</span>
              </label>
              <div className='clm-login-password-wrap'>
                <input
                  id='clm-password'
                  className='ui-input'
                  type={showPassword ? "text" : "password"}
                  autoComplete='current-password'
                  placeholder='Nhập mật khẩu xác thực'
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type='button'
                  className='clm-login-toggle-pw'
                  onClick={() => setShowPassword((prev) => !prev)}>
                  {showPassword ? "Ẩn" : "Hiện"}
                </button>
              </div>
              <span className='ui-field-hint'>
                Sau khi xác thực, hệ thống chuyển thẳng vào giao diện đúng vai
                trò được Admin phân quyền.
              </span>
            </div>

            <button
              type='submit'
              disabled={submitting}
              className='ui-button ui-button-primary'
              style={{ width: "100%", marginTop: 6 }}>
              {submitting ? "Đang xác thực..." : "Đăng nhập vào hệ thống"}
            </button>
          </form>

          <hr className='clm-login-divider' />

          <div className='clm-login-extra-links'>
            <Link to='/partner/verify'>
              🔑 Đối tác bên ngoài truy cập bằng Mã mời &amp; OTP
            </Link>
            {isLocalHost && (
              <a
                href='http://localhost:8080'
                target='_blank'
                rel='noreferrer'>
                🏫 Mở Server Trường mô phỏng PHP (:8080) ở tab mới
              </a>
            )}
          </div>
        </Card>

        {demoMode && (
          <Card
            variant='shared'
            title='Truy cập nhanh 6 Phân hệ theo Vai trò (Tài khoản mẫu đồng bộ Backend)'>
            <p style={{ marginTop: 0, marginBottom: 14, color: "#475569", fontSize: 13.5 }}>
              Chọn <strong>Vào ngay</strong> để đăng nhập tự động vào phân hệ
              tương ứng, hoặc bấm <strong>Điền TK</strong> để kiểm thử khung
              đăng nhập bên trái:
            </p>

            <div className='clm-role-cards'>
              {DEMO_ACCOUNTS.map((acc) => (
                <article key={acc.key} className='clm-role-card'>
                  <div>
                    <div className='clm-role-card-head'>
                      <h3>{acc.roleTitle}</h3>
                      <span className={ROLE_BADGE_CLASS[acc.role]}>
                        {acc.role.toUpperCase()}
                      </span>
                    </div>
                    <p>{acc.description}</p>
                  </div>

                  <div>
                    <div className='clm-role-cred'>
                      <div>
                        TK: <code>{acc.username}</code> ({acc.employeeCode})
                      </div>
                      <div>
                        MK: <code>{acc.password}</code>
                      </div>
                    </div>

                    <div className='clm-role-card-actions' style={{ marginTop: 10 }}>
                      <button
                        type='button'
                        disabled={submitting}
                        className='ui-button ui-button-secondary ui-button-sm'
                        onClick={() => {
                          setUsername(acc.username);
                          setPassword(acc.password);
                          setError(null);
                        }}>
                        Điền TK
                      </button>

                      <button
                        type='button'
                        disabled={submitting}
                        className='ui-button ui-button-primary ui-button-sm'
                        onClick={() => handleQuickEnter(acc.key)}>
                        Vào ngay →
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </Card>
        )}
      </main>

      <footer className='clm-login-footer'>
        <span>Trường Đại học Sư phạm – Đại học Đà Nẵng (UED)</span>
        <span>
          Kiến trúc hợp nhất: Frontend (:5173) · Core API (:4000) · Kho HR HEMIS
          (:4001) · Cổng Trường (:8080)
        </span>
      </footer>
    </div>
  );
}
