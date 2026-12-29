import type {
  CreatorContract,
  ContractTemplate,
} from "../../types/creatorDemo";

import {
  formatDate,
  money,
} from "../../utils/creatorHelpers";

export default function CreatorA4Preview({
  contract,
  template,
}: {
  contract: CreatorContract;
  template?: ContractTemplate;
}) {
  return (
    <div className="clm-paper">
      <div className="clm-paper-header">
        <strong>
          CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
        </strong>

        <span>Độc lập – Tự do – Hạnh phúc</span>
      </div>

      <h2>
        {contract.title || template?.name || "HỢP ĐỒNG"}
      </h2>

      <p className="clm-paper-code">
        Số: {contract.id || "……/……/HĐ-ĐHSP"}
      </p>

      <hr />

      <p>
        <strong>BÊN A:</strong> TRƯỜNG ĐẠI HỌC SƯ PHẠM –
        ĐẠI HỌC ĐÀ NẴNG
      </p>

      <p>Đơn vị đề xuất: {contract.department}</p>

      <p>
        <strong>BÊN B:</strong>{" "}
        {contract.partner || "………………………"}
      </p>

      <p>
        Email: {contract.email || "………………………"}
      </p>

      <hr />

      <p>
        <strong>Điều 1. Nội dung công việc:</strong>{" "}
        {contract.scope || "Chưa nhập nội dung."}
      </p>

      {contract.quantity && (
        <p>Khối lượng thực hiện: {contract.quantity}</p>
      )}

      <p>
        <strong>Điều 2. Giá trị hợp đồng:</strong>{" "}
        {money(contract.value)}
      </p>

      <p>
        <strong>Điều 3. Hiệu lực:</strong> Từ{" "}
        {formatDate(contract.start)} đến{" "}
        {formatDate(contract.end)}.
      </p>

      <div className="clm-fixed">
        <small>Điều khoản cố định – Khóa chỉnh sửa</small>

        <p>
          <strong>Điều 4. Quyền và nghĩa vụ:</strong>{" "}
          {template?.fixedClause ||
            "Nội dung cần được thẩm định ngoại lệ."}
        </p>
      </div>

      <div className="clm-paper-sign">
        <strong>ĐẠI DIỆN BÊN A</strong>
        <strong>ĐẠI DIỆN BÊN B</strong>
      </div>

      <p className="clm-paper-note">
        Bản minh họa giao diện, không phải hợp đồng chính thức.
      </p>
    </div>
  );
}