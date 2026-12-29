import { useState } from "react";

import { useManager } from
  "../../context/ManagerContext";

import { ManagerPage } from
  "../../components/manager/ManagerUI";

import Card from "../../components/ui/Card";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";

export default function WorkflowConfigPage() {
  const {
    templates,
    thresholds,
    saveThreshold,
  } = useManager();

  const [id, setId] = useState(
    templates[3]?.id || templates[0]?.id || ""
  );

  const [value, setValue] = useState(
    String(thresholds[id] ?? 100000000)
  );

  const [message, setMessage] = useState("");

  const amount =
    Number(value).toLocaleString("vi-VN") +
    " VNĐ";

  return (
    <ManagerPage title="Cấu hình quy trình thẩm định & phê duyệt hợp đồng">
      <Card variant="shared">
        <form
          className="mg-form"
          onSubmit={(e) => {
            e.preventDefault();

            setMessage(
              value.trim() &&
              saveThreshold(id, Number(value))
                ? "Đã lưu cấu hình mẫu."
                : "Ngưỡng phải là số nguyên không âm."
            );
          }}
        >
          <div className="mg-form-grid">
            <label>
              Loại hợp đồng áp dụng

              <select
                className="ui-input"
                value={id}
                onChange={(e) => {
                  const next = e.target.value;

                  setId(next);

                  setValue(
                    String(
                      thresholds[next] ?? 100000000
                    )
                  );

                  setMessage("");
                }}
              >
                {templates.map((item) => (
                  <option
                    key={item.id}
                    value={item.id}
                  >
                    {item.name} ({item.id})
                  </option>
                ))}
              </select>
            </label>

            <label>
              Ngưỡng trình Ban Giám hiệu (VNĐ)

              <input
                className="ui-input"
                type="number"
                min="0"
                step="1"
                value={value}
                required
                onChange={(e) => {
                  setValue(e.target.value);
                  setMessage("");
                }}
              />
            </label>
          </div>

          <Card
            variant="shared"
            title="Các bước xử lý & điều kiện chuyển trạng thái"
          >
            <div className="mg-step">
              <div>
                <strong>
                  Bước 1: Thẩm định pháp chế & tài chính
                </strong>

                <p>
                  Điều kiện chuyển: hồ sơ đầy đủ,
                  thẩm định hoàn tất và không có
                  yêu cầu trả về.
                </p>
              </div>

              <StatusBadge tone="green">
                Bắt buộc
              </StatusBadge>
            </div>

            <div className="mg-step">
              <div>
                <strong>
                  Bước 2: Phê duyệt cấp Trưởng đơn vị / Khoa
                </strong>

                <p>
                  Hồ sơ dưới {amount}, không có
                  điều khoản ngoại lệ, sau khi
                  thẩm định đạt.
                </p>
              </div>

              <StatusBadge tone="blue">
                Theo ngưỡng
              </StatusBadge>
            </div>

            <div className="mg-step">
              <div>
                <strong>
                  Bước 3: Phê duyệt nội bộ Ban Giám hiệu
                </strong>

                <p>
                  Hồ sơ từ {amount} hoặc có
                  điều khoản ngoại lệ, sau khi
                  thẩm định đạt.
                </p>
              </div>

              <StatusBadge tone="yellow">
                Cấp cao nhất
              </StatusBadge>
            </div>
          </Card>

          <p className="mg-note">
            Ngưỡng và nhánh xử lý là cấu hình
            minh họa, chưa phải quy định chính
            thức hoặc cơ chế thực thi quyền.
          </p>

          {message && (
            <p role="status">{message}</p>
          )}

          <div className="ui-form-actions">
            <Button type="submit">
              Lưu cấu hình quy trình
            </Button>
          </div>
        </form>
      </Card>
    </ManagerPage>
  );
}