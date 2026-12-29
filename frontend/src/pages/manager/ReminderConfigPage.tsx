import { useState } from "react";

import { useManager } from
  "../../context/ManagerContext";

import type { ReminderConfig } from
  "../../types/manager";

import { ManagerPage } from
  "../../components/manager/ManagerUI";

import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";

export default function ReminderConfigPage() {
  const {
    reminder,
    saveReminder,
  } = useManager();

  const [draft, setDraft] =
    useState<ReminderConfig>({ ...reminder });

  const [message, setMessage] = useState("");

  const change = (
    patch: Partial<ReminderConfig>
  ) => {
    setDraft((old) => ({
      ...old,
      ...patch,
    }));

    setMessage("");
  };

  const days = [
    {
      key: "first",
      label: "Mốc nhắc lần 1",
    },
    {
      key: "second",
      label: "Mốc nhắc lần 2",
    },
    {
      key: "urgent",
      label: "Mốc nhắc khẩn cấp",
    },
  ] as const;

  const channels = [
    {
      key: "portal",
      label: "Thông báo trên cổng CLM – UED",
    },
    {
      key: "email",
      label: "Email công vụ cho Người tạo hợp đồng",
    },
    {
      key: "weekly",
      label: "Cảnh báo tổng hợp hàng tuần cho Trưởng đơn vị",
    },
  ] as const;

  return (
    <ManagerPage title="Cấu hình quy tắc nhắc thời hạn tự động">
      <Card variant="shared">
        <form
          className="mg-form"
          onSubmit={(e) => {
            e.preventDefault();

            setMessage(
              saveReminder(draft)
                ? "Đã lưu cấu hình nhắc thời hạn."
                : "Các mốc phải là số ngày nguyên dương, giảm dần và chọn ít nhất một kênh."
            );
          }}
        >
          <div className="mg-form-grid mg-three">
            {days.map((item) => (
              <label key={item.key}>
                {item.label} (ngày)

                <input
                  className="ui-input"
                  type="number"
                  min="1"
                  step="1"
                  required
                  value={draft[item.key]}
                  onChange={(e) =>
                    change({
                      [item.key]:
                        Number(e.target.value),
                    })
                  }
                />
              </label>
            ))}
          </div>

          <Card
            variant="shared"
            title="Kênh gửi thông báo & đối tượng nhận"
          >
            {channels.map((item) => (
              <label
                key={item.key}
                className="mg-check-line"
              >
                <input
                  type="checkbox"
                  checked={draft[item.key]}
                  onChange={(e) =>
                    change({
                      [item.key]: e.target.checked,
                    })
                  }
                />

                {item.label}
              </label>
            ))}
          </Card>

          {message && (
            <p role="status">{message}</p>
          )}

          <div className="ui-form-actions">
            <Button type="submit">
              Lưu cấu hình
            </Button>
          </div>
        </form>
      </Card>
    </ManagerPage>
  );
}