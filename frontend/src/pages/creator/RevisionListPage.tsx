import { Link } from "react-router-dom";
import { LockKeyhole } from "lucide-react";

import { useCreatorDemo } from
  "../../context/CreatorDemoContext";

import {
  Toolbar,
  Panel,
  Table,
  Tag,
  Empty,
} from "../../components/clm/CreatorUI";

import {
  canEdit,
  contractPath,
  isLocked,
} from "../../utils/creatorHelpers";

export default function RevisionListPage() {
  const { contracts } = useCreatorDemo();

  const rows = contracts.filter(
    (item) => item.status === "Cần chỉnh sửa"
  );

  return (
    <>
      <Toolbar>
        <span className="clm-muted">
          Hiển thị các hồ sơ bị trả về từ bước
          Thẩm định hoặc Phê duyệt
        </span>
      </Toolbar>

      {rows.some(isLocked) && (
        <div className="clm-alert clm-info">
          <LockKeyhole size={16} />

          {" "}Lưu ý: Hồ sơ đang được đối tác bổ sung
          sẽ tạm thời bị khóa chỉnh sửa.
        </div>
      )}

      <Panel
        title={`Danh sách hồ sơ cần chỉnh sửa (${rows.length} hồ sơ)`}
      >
        {rows.length > 0 ? (
          <Table
            headers={[
              "STT",
              "Mã hợp đồng",
              "Tên hợp đồng",
              "Người trả hồ sơ",
              "Nội dung yêu cầu chỉnh sửa",
              "Trạng thái khóa",
              "Thao tác",
            ]}
          >
            {rows.map((contract, index) => (
              <tr key={contract.id}>
                <td>{index + 1}</td>
                <td>{contract.id}</td>
                <td>{contract.title}</td>
                <td>{contract.reviewer || "—"}</td>
                <td>{contract.reviewNote || "—"}</td>

                <td>
                  {isLocked(contract) ? (
                    <Tag tone="yellow">
                      Hồ sơ bị khóa
                    </Tag>
                  ) : contract.conflict ? (
                    <Tag tone="yellow">
                      Cần đối chiếu
                    </Tag>
                  ) : (
                    <Tag tone="green">
                      Sẵn sàng sửa
                    </Tag>
                  )}
                </td>

                <td>
                  <Link
                    className={`clm-btn ${
                      canEdit(contract) ? "clm-primary" : ""
                    }`}
                    to={
                      contractPath(contract.id) +
                      (canEdit(contract) ? "/edit" : "")
                    }
                  >
                    {canEdit(contract)
                      ? "Mở chỉnh sửa"
                      : "Xem chi tiết"}
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty message="Không có hồ sơ cần chỉnh sửa." />
        )}
      </Panel>
    </>
  );
}