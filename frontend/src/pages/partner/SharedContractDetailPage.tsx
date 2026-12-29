import { Link, Navigate } from "react-router-dom";

import { usePartner } from "../../context/PartnerContext";

import {
  PartnerPage,
  PartnerStatus,
  ContractProgress,
  ReadOnlyDraft,
  partnerPath,
} from "../../components/partner/PartnerUI";

import Card from "../../components/ui/Card";

export default function SharedContractDetailPage() {
  const { contract } = usePartner();

  if (!contract) {
    return <Navigate to='/partner/verify' replace />;
  }

  const path = partnerPath(contract.id);

  return (
    <PartnerPage
      title={"Chi tiết hợp đồng: " + contract.title}
      actions={<span>{contract.id}</span>}>
      <ContractProgress contract={contract} />

      <Card variant='shared'>
        <dl className='pt-summary'>
          <div>
            <dt>Đơn vị đầu mối UED</dt>

            <dd>
              {contract.unit} · {contract.contact}
            </dd>
          </div>

          <div>
            <dt>Thời hạn thực hiện</dt>

            <dd>{contract.period}</dd>
          </div>

          <div>
            <dt>Trạng thái xử lý</dt>

            <dd>
              <PartnerStatus contract={contract} />
            </dd>
          </div>
        </dl>

        <ReadOnlyDraft contract={contract} />

        <div className='ui-form-actions'>
          <Link
            className='ui-button ui-button-secondary'
            to={path + "/history"}>
            Lịch sử đề nghị điều khoản
          </Link>

          <Link className='ui-button ui-button-primary' to={path + "/edit"}>
            Bổ sung thông tin / Đề nghị sửa
          </Link>
        </div>
      </Card>
    </PartnerPage>
  );
}
