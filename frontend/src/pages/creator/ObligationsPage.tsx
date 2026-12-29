import { Link } from "react-router-dom";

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
  contractPath,
  formatDate,
  daysUntil,
} from "../../utils/creatorHelpers";

export default function ObligationsPage() {
  const { contracts } = useCreatorDemo();

  const rows = contracts
    .flatMap((contract) =>
      contract.deadline
        ? [
            {
              contract,
              deadline: contract.deadline,
              days: daysUntil(contract.deadline.date),
            },
          ]
        : []
    )
    .sort((a, b) => a.days - b.days);

  const urgent = rows.filter(
    (item) => item.days <= 7
  ).length;

  const upcoming = rows.filter(
    (item) => item.days > 7 && item.days <= 30
  ).length;

  return (
    <>
      <Toolbar>
        <Tag tone="red">
          {urgent} quá hạn / ≤ 7 ngày
        </Tag>

        <Tag tone="yellow">
          {upcoming} sắp đến hạn (≤ 30 ngày)
        </Tag>
      </Toolbar>

      <Panel title="Theo dõi thời hạn hiệu lực & nghiệm thu hợp đồng">
        {rows.length ? (
          <Table
            headers={[
              "Mã hợp đồng",
              "Tên hợp đồng",
              "Mốc thời hạn",
              "Ngày hết hạn",
              "Cảnh báo",
              "Thao tác",
            ]}
          >
            {rows.map(({ contract, deadline, days }) => (
              <tr key={contract.id}>
                <td>{contract.id}</td>
                <td>{contract.title}</td>
                <td>{deadline.title}</td>
                <td>{formatDate(deadline.date)}</td>

                <td>
                  <Tag
                    tone={
                      days <= 7
                        ? "red"
                        : days <= 30
                          ? "yellow"
                          : "green"
                    }
                  >
                    {days < 0
                      ? `Quá hạn ${Math.abs(days)} ngày`
                      : days === 0
                        ? "Đến hạn hôm nay"
                        : `Còn ${days} ngày`}
                  </Tag>
                </td>

                <td>
                  <Link
                    className="clm-btn"
                    to={contractPath(contract.id)}
                  >
                    Xem hồ sơ
                  </Link>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <Empty message="Không có hợp đồng cần theo dõi." />
        )}
      </Panel>
    </>
  );
}