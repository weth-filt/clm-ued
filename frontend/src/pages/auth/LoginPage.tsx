import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import logo from "../../assets/logos/logo.jpg";
import { useAuth } from "../../hooks/useAuth";

import "../../styles/login-portal.css";

export default function LoginPage() {
  const { user, loginWithCredentials } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return (
      <Navigate
        to={user.role === "partner" ? "/partner" : "/portal"}
        replace
      />
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const loggedIn = await loginWithCredentials(username, password);
      navigate(loggedIn.role === "partner" ? "/partner" : "/portal", {
        replace: true,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Đăng nhập không thành công. Vui lòng kiểm tra lại tài khoản.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className='ued-auth-page'>
      <div className='ued-auth-frame'>
        <header className='ued-auth-top-banner'>
          <div className='ued-auth-brand'>
            <img
              src={logo}
              alt='Logo Trường Đại học Sư phạm – Đại học Đà Nẵng'
              className='ued-auth-logo'
            />
            <div className='ued-auth-brand-text'>
              <span className='ued-parent-org'>ĐẠI HỌC ĐÀ NẴNG</span>
              <strong className='ued-school-name'>TRƯỜNG ĐẠI HỌC SƯ PHẠM</strong>
              <span className='ued-sys-sub'>HỆ THỐNG TÍCH HỢP THÔNG TIN</span>
            </div>
          </div>

          <h2 className='ued-auth-banner-title'>Đăng nhập cán bộ</h2>
        </header>

        <div className='ued-auth-subbar'>
          <span className='ued-auth-subbar-title'>
            HỆ THỐNG DÀNH CHO CÁN BỘ, GIẢNG VIÊN
          </span>

          <Link to='/partner/verify' className='ued-auth-partner-entry'>
            Cổng xác thực dành cho Đối tác
          </Link>
        </div>

        <main className='ued-auth-stage'>
          <section className='ued-auth-card' aria-label='Khung xác thực tài khoản'>
            <div className='ued-auth-hero'>
              <span className='ued-auth-pill'>UED · ĐẠI HỌC ĐÀ NẴNG</span>
              <h2>Hệ thống Quản lý Hợp đồng CLM</h2>
              <p>
                Nền tảng khởi tạo, thẩm định, trình duyệt, ký kết và theo dõi
                nghĩa vụ hợp đồng dành cho Cán bộ, Giảng viên &amp; Các đơn vị.
              </p>
            </div>

            <div className='ued-auth-form-pane'>
              <span className='ued-auth-eyebrow'>CỔNG XÁC THỰC NỘI BỘ</span>
              <h1>Đăng nhập hệ thống</h1>
              <p className='ued-auth-desc'>
                Dành cho cán bộ, giảng viên. Sử dụng tài khoản đã được cấp để
                truy cập các chức năng.
              </p>

              {error && (
                <div className='ued-auth-error' role='alert'>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className='ued-auth-field'>
                  <label htmlFor='clm-login-user'>Tên đăng nhập</label>
                  <div className='ued-auth-input-wrap'>
                    <input
                      id='clm-login-user'
                      className='ued-auth-input'
                      type='text'
                      autoComplete='username'
                      placeholder='Nhập tên đăng nhập hoặc mã cán bộ'
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className='ued-auth-field'>
                  <label htmlFor='clm-login-password'>Mật khẩu</label>
                  <div className='ued-auth-input-wrap'>
                    <input
                      id='clm-login-password'
                      className='ued-auth-input has-toggle'
                      type={showPassword ? "text" : "password"}
                      autoComplete='current-password'
                      placeholder='Nhập mật khẩu'
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type='button'
                      className='ued-auth-pw-toggle'
                      onClick={() => setShowPassword((prev) => !prev)}>
                      {showPassword ? "Ẩn" : "Hiện"}
                    </button>
                  </div>
                </div>

                <button
                  type='submit'
                  disabled={submitting}
                  className='ued-auth-submit'>
                  {submitting ? "Đang xác thực..." : "Đăng nhập"}
                </button>
              </form>

              <div className='ued-auth-partner-note'>
                <span>Đối tác bên ngoài được mời?</span>
                <Link to='/partner/verify'>Xác thực mã mời &amp; OTP</Link>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
