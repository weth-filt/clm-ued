import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

import { usePartner } from "../../context/PartnerContext";

export default function PartnerInvitationStatusPage() {
  const { logout } = usePartner();

  return (
    <section className='pt-message'>
      <h1 className='pt-message-title pt-danger'>
        <ShieldAlert />
        Liên kết hết hạn hoặc không có quyền truy cập
      </h1>

      <div className='pt-message-body'>
        <p>
          Phiên truy cập có thể đã hết hạn 72 giờ, bị thu hồi hoặc không được
          cấp quyền cho hồ sơ này.
        </p>

        <div className='pt-receipt'>
          <strong>Hướng dẫn xử lý</strong>

          <p>
            Vui lòng liên hệ cán bộ đầu mối UED để được kiểm tra quyền truy cập
            và cấp lời mời mới nếu đủ điều kiện.
          </p>
        </div>

        <div className='ui-form-actions'>
          <Link
            to='/partner/verify'
            onClick={logout}
            className='ui-button ui-button-primary'>
            Thử mã truy cập khác
          </Link>
        </div>
      </div>
    </section>
  );
}
