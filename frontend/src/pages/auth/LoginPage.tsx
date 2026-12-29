import { Link, Navigate } from "react-router-dom";

import Card from "../../components/ui/Card";

import { useAuth } from "../../hooks/useAuth";

import { ROLE_HOME } from "../../constants/roles";

export default function LoginPage() {
  const { user, demoMode } = useAuth();

  if (user) {
    return <Navigate to={ROLE_HOME[user.role]} replace />;
  }

  return (
    <main
      style={{
        maxWidth: 720,
        margin: "48px auto",
        padding: 16,
      }}>
      <Card variant='shared' title='CLM – UED'>
        <p>Chức năng đăng nhập chưa kết nối backend.</p>

        <p>
          <Link to='/partner/verify'>Xác thực dành cho đối tác bên ngoài</Link>
        </p>

        {demoMode && (
          <>
            <p>
              Chế độ phát triển: có thể xem bốn giao diện sử dụng dữ liệu mẫu.
            </p>

            <div className='ui-form-actions'>
              <Link to='/creator' className='ui-button ui-button-secondary'>
                Xem Người tạo
              </Link>

              <Link to='/reviewer' className='ui-button ui-button-primary'>
                Xem Người thẩm định
              </Link>

              <Link to='/approver' className='ui-button ui-button-secondary'>
                Xem Người duyệt
              </Link>

              <Link to='/manager' className='ui-button ui-button-secondary'>
                Xem Người quản lý
              </Link>
            </div>
          </>
        )}
      </Card>
    </main>
  );
}
