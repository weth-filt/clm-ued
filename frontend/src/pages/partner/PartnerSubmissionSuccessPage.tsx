import { Link, Navigate } from "react-router-dom";

import { CheckCircle2 } from "lucide-react";

import { usePartner } from "../../context/PartnerContext";

import { partnerDate, partnerPath } from "../../components/partner/PartnerUI";

export default function PartnerSubmissionSuccessPage() {
  const { contract, receipt } = usePartner();

  if (!contract) {
    return <Navigate to='/partner/verify' replace />;
  }

  if (!receipt) {
    return <Navigate to={partnerPath(contract.id)} replace />;
  }

  return (
    <section className='pt-message'>
      <h1 className='pt-message-title pt-success'>
        <CheckCircle2 />

        {receipt.kind === "info" ?
          "Gửi thông tin bổ sung thành công"
        : "Gửi đề nghị điều khoản thành công"}
      </h1>

      <div className='pt-message-body'>
        <p>
          Dữ liệu của hợp đồng <strong>{receipt.contractId}</strong> đã được ghi
          nhận trong môi trường thử nghiệm.
        </p>

        <dl className='pt-receipt'>
          <dt>Mã biên nhận</dt>
          <dd>{receipt.id}</dd>

          <dt>Thời gian gửi</dt>
          <dd>{partnerDate(receipt.date)}</dd>

          <dt>Trạng thái tiếp theo</dt>
          <dd>Chờ cán bộ đầu mối UED xử lý.</dd>
        </dl>

        <div className='ui-form-actions'>
          <Link
            className='ui-button ui-button-secondary'
            to={partnerPath(contract.id)}>
            Xem chi tiết hợp đồng
          </Link>

          <Link className='ui-button ui-button-primary' to='/partner/contracts'>
            Về danh sách hợp đồng
          </Link>
        </div>
      </div>
    </section>
  );
}
