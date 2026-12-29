import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Download } from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import { templates } from "../../mock/creatorData";

import {
  Toolbar,
  Panel,
  Tag,
  Dialog,
  MissingContract,
} from "../../components/clm/CreatorUI";

import CreatorA4Preview from
  "../../components/clm/ContractA4Preview";

import { contractPath } from "../../utils/creatorHelpers";

export default function ContractPdfPage() {
  const { id } = useParams();

  const { contracts } = useCreatorDemo();

  const contract = contracts.find(
    (item) => item.id === id
  );

  const [confirm, setConfirm] = useState(false);

  if (!contract) {
    return <MissingContract />;
  }

  if (contract.status !== "Đã phê duyệt nội bộ") {
    return (
      <Panel title="Chưa thể tải hợp đồng PDF">
        <p>
          Hợp đồng phải được phê duyệt nội bộ
          trước khi xuất bản in.
        </p>

        <Link
          className="clm-btn"
          to={contractPath(contract.id)}
        >
          Quay lại chi tiết
        </Link>
      </Panel>
    );
  }

  const template = templates.find(
    (item) => item.id === contract.templateId
  );

  return (
    <div className="clm-pdf-page">
      <Toolbar
        backTo={contractPath(contract.id)}
        backLabel="Quay lại chi tiết hợp đồng"
      >
        <Tag tone="green">
          {contract.id} · {contract.status}
        </Tag>

        <button
          className="clm-btn clm-primary"
          onClick={() => setConfirm(true)}
        >
          <Download size={16} />
          Tải bản PDF chuẩn A4
        </button>
      </Toolbar>

      <Panel title="Xem trước tài liệu hợp đồng khổ A4">
        <div className="clm-preview clm-pdf-preview">
          <CreatorA4Preview
            contract={contract}
            template={template}
          />
        </div>

        <p className="clm-muted clm-small">
          Đã phê duyệt nội bộ (chưa ký chính thức).
        </p>
      </Panel>

      {confirm && (
        <Dialog
          title="Xác nhận xuất bản in A4"
          onClose={() => setConfirm(false)}
        >
          <p>
            Bạn có muốn xuất bản in hợp đồng khổ A4 không?
          </p>

          <p>
            Chọn Save as PDF trong hộp thoại in
            để lưu thành file PDF.
          </p>

          <div className="clm-actions clm-end">
            <button
              className="clm-btn"
              onClick={() => setConfirm(false)}
            >
              Hủy bỏ
            </button>

            <button
              className="clm-btn clm-primary"
              onClick={() => {
                setConfirm(false);

                setTimeout(() => {
                  window.print();
                }, 100);
              }}
            >
              Xác nhận xuất PDF
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}