import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { Plus, PencilLine } from "lucide-react";

import { useManager } from "../../context/ManagerContext";

import { managerDate } from "../../types/manager";

import {
  ManagerPage,
  EmptyRow,
  includesText,
} from "../../components/manager/ManagerUI";

import FilterBar from "../../components/ui/FilterBar";
import DataTable from "../../components/ui/DataTable";
import StatusBadge from "../../components/ui/StatusBadge";
import Button from "../../components/ui/Button";
import Modal from "../../components/ui/Modal";

export default function TemplateListPage() {
  const { templates, addTemplate } = useManager();

  const navigate = useNavigate();

  const [filters, setFilters] = useState<Record<string, string>>({});

  const [open, setOpen] = useState(false);

  const [id, setId] = useState("");

  const [name, setName] = useState("");

  const [error, setError] = useState("");

  // Lọc danh sách mẫu hợp đồng

  const rows = templates.filter((template) =>
    includesText(template.id + " " + template.name, filters.search),
  );

  // Mở hộp thoại thêm mẫu

  function handleOpenModal() {
    setId("");
    setName("");
    setError("");
    setOpen(true);
  }

  // Đóng hộp thoại

  function handleCloseModal() {
    setOpen(false);
    setError("");
  }

  return (
    <ManagerPage
      title='Quản lý mẫu hợp đồng chuẩn nhà trường'
      back='/manager'
      label='Quay lại trang chủ'
      actions={
        <Button onClick={handleOpenModal}>
          <Plus size={17} />
          Thêm mẫu hợp đồng
        </Button>
      }>
      {/* Bộ lọc danh sách mẫu */}

      <FilterBar
        title='Bộ lọc mẫu hợp đồng'
        fields={[
          {
            key: "search",
            kind: "search",
            label: "Tìm kiếm mẫu",
            placeholder: "Mã hoặc tên mẫu...",
            wide: true,
          },
        ]}
        values={filters}
        onChange={(key, value) =>
          setFilters((old) => ({
            ...old,
            [key]: value,
          }))
        }
        onReset={() => setFilters({})}
        totalCount={templates.length}
        resultCount={rows.length}
        countLabel='mẫu'
      />

      {/* Bảng danh sách mẫu hợp đồng */}

      <DataTable
        variant='shared'
        headers={[
          "Tên mẫu",
          "Mã mẫu",
          "Phiên bản",
          "Ngày cập nhật",
          "Trạng thái",
          "Thao tác",
        ]}>
        {rows.map((template) => (
          <tr key={template.id}>
            <td>{template.name}</td>

            <td>{template.id}</td>

            <td>{template.activeVersion}</td>

            <td>{managerDate(template.updated)}</td>

            <td>
              <StatusBadge tone='green'>Đang áp dụng</StatusBadge>
            </td>

            <td>
              <Link
                className='ui-button ui-button-secondary'
                to={"/manager/templates/" + encodeURIComponent(template.id)}>
                <PencilLine size={15} />
                Chỉnh sửa
              </Link>
            </td>
          </tr>
        ))}

        {rows.length === 0 && <EmptyRow count={6} />}
      </DataTable>

      {/* Hộp thoại thêm mẫu hợp đồng */}

      {open && (
        <Modal
          title='Thêm mẫu hợp đồng'
          variant='shared'
          onClose={handleCloseModal}>
          <form
            className='mg-form'
            onSubmit={(event) => {
              event.preventDefault();

              const templateId = id.trim().toUpperCase();

              const templateName = name.trim();

              if (!addTemplate(templateId, templateName)) {
                setError("Mã mẫu đã tồn tại hoặc thông tin chưa đầy đủ.");

                return;
              }

              setOpen(false);

              navigate("/manager/templates/" + encodeURIComponent(templateId));
            }}>
            <label>
              Mã mẫu
              <input
                className='ui-input'
                value={id}
                placeholder='Ví dụ: MAU-HD-06'
                onChange={(event) => setId(event.target.value)}
                required
              />
            </label>

            <label>
              Tên mẫu
              <input
                className='ui-input'
                value={name}
                placeholder='Nhập tên mẫu hợp đồng'
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>

            {error && (
              <p role='alert' className='mg-error'>
                {error}
              </p>
            )}

            <div className='ui-form-actions'>
              <Button tone='secondary' onClick={handleCloseModal}>
                Hủy
              </Button>

              <Button type='submit'>Thêm mẫu</Button>
            </div>
          </form>
        </Modal>
      )}
    </ManagerPage>
  );
}
