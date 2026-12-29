import { useState } from "react";

import { Link } from "react-router-dom";
import { Eye, FilePlus, Plus } from "lucide-react";

import {
  templates,
  DEPARTMENT,
} from "../../mock/creatorData";

import {
  Toolbar,
  Panel,
  Tag,
  Dialog,
} from "../../components/clm/CreatorUI";

import CreatorA4Preview from
  "../../components/clm/ContractA4Preview";

import type {
  ContractTemplate,
  CreatorContract,
} from "../../types/creatorDemo";

export default function SelectTemplatePage() {
  const [preview, setPreview] =
    useState<ContractTemplate | null>(null);

  function example(template: ContractTemplate): CreatorContract {
    return {
      id: "",
      templateId: template.id,
      title: template.name,
      type: template.type,
      department: DEPARTMENT,
      partner: "",
      email: "",
      value: "",
      quantity: "",
      scope: "",
      start: "",
      end: "",
      created: "",
      status: "Bản nháp",
      locked: false,
      version: template.version,
      attachments: [],
      history: [],
    };
  }

  const createPath = (id: string) =>
    `/creator/contracts/new?template=${id}`;

  return (
    <>
      <Toolbar>
        <span className="clm-muted">
          Bước 1/2: Chọn mẫu hợp đồng hoặc thêm mẫu mới
        </span>

        <Link
          to="/creator/partner-template"
          className="clm-btn clm-primary"
        >
          <Plus size={16} />
          Thêm mẫu hợp đồng
        </Link>
      </Toolbar>

      <Panel title="Danh sách mẫu hợp đồng do Trường Đại học Sư phạm ban hành">
        <div className="clm-template-grid">
          {templates.map((template, index) => (
            <article
              className="clm-template"
              key={template.id}
            >
              <div className="clm-line">
                <Tag>
                  {template.id} · {template.version}
                </Tag>

                <Tag tone="green">Đang áp dụng</Tag>
              </div>

              <h2>
                {index + 1}. {template.name}
              </h2>

              <p>{template.description}</p>

              <div className="clm-card-actions">
                <button
                  className="clm-btn"
                  onClick={() => setPreview(template)}
                >
                  <Eye size={16} />
                  Xem mẫu
                </button>

                <Link
                  className="clm-btn clm-primary"
                  to={createPath(template.id)}
                >
                  <FilePlus size={16} />
                  Sử dụng mẫu
                </Link>
              </div>
            </article>
          ))}
        </div>
      </Panel>

      {preview && (
        <Dialog
          title={`Xem mẫu ${preview.id}`}
          onClose={() => setPreview(null)}
          wide
        >
          <CreatorA4Preview
            contract={example(preview)}
            template={preview}
          />

          <div className="clm-actions clm-end">
            <Link
              className="clm-btn clm-primary"
              to={createPath(preview.id)}
            >
              Sử dụng mẫu
            </Link>
          </div>
        </Dialog>
      )}
    </>
  );
}