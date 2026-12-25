import * as React from 'react';
import {
  BookOpen,
  FilePlus2,
  Lock,
  Plus,
  SlidersHorizontal,
  Trash2,
  Unlock,
} from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Input } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';

export function AdminTemplatesPage() {
  const { templates, createTemplate, updateTemplate, deleteTemplate, can } = useClm();
  const [selectedId, setSelectedId] = React.useState<string>(templates[0]?.id ?? '');

  // New template creator drawer
  const [createOpen, setCreateOpen] = React.useState(false);
  const [newTplCode, setNewTplCode] = React.useState('');
  const [newTplName, setNewTplName] = React.useState('');
  const [newTplCategory, setNewTplCategory] = React.useState('Hợp tác & Chuyên môn');
  const [newTplDesc, setNewTplDesc] = React.useState('');

  // New clause form
  const [newClauseTitle, setNewClauseTitle] = React.useState('');
  const [newClauseContent, setNewClauseContent] = React.useState('');

  // New dynamic field form
  const [newFieldLabel, setNewFieldLabel] = React.useState('');
  const [newFieldRule, setNewFieldRule] = React.useState('Bắt buộc nhập');
  const [newFieldPartner, setNewFieldPartner] = React.useState(false);

  const selected = templates.find((t) => t.id === selectedId) ?? templates[0];

  const handleCreateTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplName.trim()) return;
    const code =
      newTplCode.trim().toUpperCase() || `MAU-0${templates.length + 1}-DYN`;
    const created = await createTemplate({
      code,
      name: newTplName.trim(),
      shortName: newTplName.trim(),
      category: newTplCategory.trim() || 'Hợp đồng chuyên môn',
      description:
        newTplDesc.trim() ||
        'Mẫu hợp đồng động do Người quản lý hệ thống khởi tạo và tùy biến điều khoản / trường nhập liệu.',
      version: 'v1.0',
      fixedClauses: [
        {
          id: `cl-${Date.now()}-1`,
          code: 'Điều 1',
          title: 'Phạm vi công việc và trách nhiệm thực hiện',
          content:
            'Hai bên thống nhất thực hiện đúng nội dung chuyên môn, tiến độ và tiêu chuẩn chất lượng theo quy định hiện hành của đơn vị.',
          locked: true,
        },
      ],
      dynamicFields: [
        {
          key: 'scopeDetail',
          label: 'Nội dung công việc chi tiết',
          type: 'text',
          required: true,
          editableByPartner: false,
          validationRule: 'Bắt buộc nhập tối thiểu 10 ký tự',
          placeholder: 'Nhập mô tả chi tiết phạm vi thực hiện...',
        },
      ],
    });
    if (created) {
      setSelectedId(created.id);
      setNewTplCode('');
      setNewTplName('');
      setNewTplDesc('');
      setCreateOpen(false);
    }
  };

  if (!selected) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-ink-secondary">Chưa có mẫu hợp đồng nào. Hãy tạo mẫu mới bên dưới.</p>
        <Button onClick={() => setCreateOpen(true)}>
          <FilePlus2 className="h-4 w-4" />
          Tạo mẫu hợp đồng đầu tiên
        </Button>
      </div>
    );
  }

  const handleToggleClauseLock = (clauseId: string) => {
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      fixedClauses: prev.fixedClauses.map((cl) =>
        cl.id === clauseId ? { ...cl, locked: !cl.locked } : cl,
      ),
    }));
  };

  const handleAddClause = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClauseTitle.trim() || !newClauseContent.trim()) return;
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      fixedClauses: [
        ...prev.fixedClauses,
        {
          id: `cl-${Date.now()}`,
          code: `Điều ${prev.fixedClauses.length + 1}`,
          title: newClauseTitle.trim(),
          content: newClauseContent.trim(),
          locked: true,
        },
      ],
    }));
    setNewClauseTitle('');
    setNewClauseContent('');
  };

  const handleRemoveClause = (clauseId: string) => {
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      fixedClauses: prev.fixedClauses.filter((c) => c.id !== clauseId),
    }));
  };

  const handleAddDynamicField = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFieldLabel.trim()) return;
    const key = `dyn_${Date.now().toString().slice(-5)}`;
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      dynamicFields: [
        ...prev.dynamicFields,
        {
          key,
          label: newFieldLabel.trim(),
          type: 'text',
          required: true,
          editableByPartner: newFieldPartner,
          validationRule: newFieldRule.trim() || 'Bắt buộc nhập',
          placeholder: 'Nhập giá trị trường dữ liệu...',
        },
      ],
    }));
    setNewFieldLabel('');
    setNewFieldPartner(false);
  };

  const handleRemoveDynamicField = (key: string) => {
    updateTemplate(selected.id, (prev) => ({
      ...prev,
      dynamicFields: prev.dynamicFields.filter((f) => f.key !== key),
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
            Quản trị Mẫu Hợp đồng ({templates.length})
          </h1>
          <HelpPopover title="Tùy biến Mẫu hợp đồng động" align="start">
            <p>
              • Bật/tắt chế độ <strong>Khóa cố định</strong> cho từng điều khoản pháp lý và thêm điều khoản mới bất kỳ
              lúc nào.
            </p>
            <p>
              • Định nghĩa các <strong>Trường dữ liệu động</strong> và đánh dấu trường nào cho phép Bên B tự điền qua
              cổng OTP.
            </p>
            <p>• Toàn bộ 03 mẫu chuẩn đã được xóa sạch tên riêng cá nhân và tổ chức theo quy định.</p>
          </HelpPopover>
        </div>
        <Button size="sm" onClick={() => setCreateOpen(!createOpen)}>
          <FilePlus2 className="h-3.5 w-3.5" />
          Tạo mẫu mới
        </Button>
      </div>

      {createOpen && (
        <Card className="border-primary/40">
          <CardHeader className="pb-3">
            <CardTitle>Khởi tạo Mẫu Hợp đồng Động mới</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreateTemplate} className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-xs font-semibold text-ink">Mã mẫu:</label>
                <Input
                  value={newTplCode}
                  onChange={(e) => setNewTplCode(e.target.value)}
                  placeholder="VD: MAU-06-TT"
                />
              </div>
              <div className="sm:col-span-5">
                <label className="mb-1 block text-xs font-semibold text-ink">Tên mẫu hợp đồng (*):</label>
                <Input
                  required
                  value={newTplName}
                  onChange={(e) => setNewTplName(e.target.value)}
                  placeholder="VD: Mẫu 06: Hợp đồng thực tập sư phạm"
                />
              </div>
              <div className="sm:col-span-4">
                <label className="mb-1 block text-xs font-semibold text-ink">Nhóm nghiệp vụ:</label>
                <Input
                  value={newTplCategory}
                  onChange={(e) => setNewTplCategory(e.target.value)}
                  placeholder="Đào tạo & Thực tập"
                />
              </div>
              <div className="sm:col-span-12">
                <label className="mb-1 block text-xs font-semibold text-ink">Mô tả phạm vi áp dụng:</label>
                <Input
                  value={newTplDesc}
                  onChange={(e) => setNewTplDesc(e.target.value)}
                  placeholder="Mô tả ngắn gọn đối tượng và đơn vị sử dụng mẫu này..."
                />
              </div>
              <div className="sm:col-span-12 flex justify-end gap-2">
                <Button type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
                  Hủy
                </Button>
                <Button type="submit">
                  <Plus className="h-4 w-4" />
                  Lưu mẫu hợp đồng mới
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Template Selector Sidebar */}
        <div className="space-y-2.5 lg:col-span-4">
          {templates.map((tpl) => {
            const active = tpl.id === selected.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedId(tpl.id)}
                className={
                  active
                    ? 'w-full rounded-xl border-2 border-primary bg-primary-subtle/50 p-4 text-left shadow-xs cursor-pointer'
                    : 'w-full rounded-xl border border-line bg-surface p-4 text-left hover:border-primary/40 cursor-pointer'
                }
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-bold text-primary">
                    {tpl.code}
                  </span>
                  <span className="text-[11px] text-ink-muted">
                    {tpl.version} • {tpl.active ? 'Đang bật' : 'Tạm ẩn'}
                  </span>
                </div>
                <p className="mt-2 text-sm font-semibold text-ink">{tpl.name}</p>
                <p className="mt-1 text-xs text-ink-secondary line-clamp-2">{tpl.description}</p>
              </button>
            );
          })}
        </div>

        {/* Selected Template Editor */}
        <div className="space-y-5 lg:col-span-8">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <CardTitle className="flex items-center gap-2">
                    <SlidersHorizontal className="h-4 w-4 text-primary" />
                    {selected.name}
                  </CardTitle>
                  <HelpPopover title={`Chi tiết pháp lý (${selected.code})`}>
                    <p>{selected.description}</p>
                    {selected.workflowFormsNote && (
                      <p className="border-t border-line pt-1.5">
                        <strong>Hồ sơ / Phụ lục:</strong> {selected.workflowFormsNote}
                      </p>
                    )}
                    {selected.legalBases && selected.legalBases.length > 0 && (
                      <div className="border-t border-line pt-1.5">
                        <p className="font-semibold text-ink">Căn cứ pháp lý ({selected.legalBases.length}):</p>
                        <ul className="mt-1 list-disc space-y-0.5 pl-4 italic">
                          {selected.legalBases.map((lb, idx) => (
                            <li key={idx}>{lb}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </HelpPopover>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateTemplate(selected.id, (prev) => ({ ...prev, active: !prev.active }))
                    }
                  >
                    {selected.active ? 'Tạm ẩn mẫu' : 'Kích hoạt mẫu'}
                  </Button>
                  {templates.length > 1 && can('template.delete') && (
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => void deleteTemplate(selected.id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Xóa mẫu
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {(selected.isoFormCode || selected.contractNumberSuffix) && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs dark:border-emerald-900 dark:bg-emerald-950/30">
                  <span className="font-medium text-emerald-900 dark:text-emerald-200">
                    Đã ẩn danh toàn bộ tên riêng
                  </span>
                  <span className="font-mono text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                    {selected.contractNumberSuffix ? `Số hiệu: ...${selected.contractNumberSuffix}` : ''}
                    {selected.isoFormCode ? ` • ${selected.isoFormCode}` : ''}
                  </span>
                </div>
              )}

              {selected.fixedClauses.map((cl) => (
                <div key={cl.id} className="rounded-xl border border-line bg-subtle/30 p-4 text-xs space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold text-ink">
                      {cl.code}: {cl.title}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant={cl.locked ? 'secondary' : 'outline'}
                        onClick={() => handleToggleClauseLock(cl.id)}
                      >
                        {cl.locked ? (
                          <>
                            <Lock className="h-3.5 w-3.5 text-primary" />
                            Đang khóa cố định
                          </>
                        ) : (
                          <>
                            <Unlock className="h-3.5 w-3.5 text-amber-600" />
                            Cho phép chỉnh sửa
                          </>
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleRemoveClause(cl.id)}
                        aria-label={`Xóa ${cl.code}`}
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <p className="leading-relaxed text-ink-secondary">{cl.content}</p>

                  {cl.alternativeOptions && cl.alternativeOptions.length > 0 && (
                    <div className="rounded-lg border border-line bg-surface p-3 space-y-2">
                      <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-primary">
                        <BookOpen className="h-3.5 w-3.5" />
                        Thư viện phương án thay thế được phê duyệt sẵn ({cl.alternativeOptions.length}):
                      </p>
                      <ul className="space-y-1.5">
                        {cl.alternativeOptions.map((alt) => (
                          <li key={alt.id} className="rounded bg-subtle/60 p-2 text-[11px]">
                            <p className="font-semibold text-ink">{alt.label}</p>
                            <p className="mt-0.5 text-ink-secondary">{alt.content}</p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}

              {/* Add new clause dynamically */}
              <form onSubmit={handleAddClause} className="space-y-2.5 border-t border-line pt-4">
                <p className="text-xs font-semibold text-ink">Thêm điều khoản mới vào mẫu:</p>
                <Input
                  value={newClauseTitle}
                  onChange={(e) => setNewClauseTitle(e.target.value)}
                  placeholder="Tiêu đề điều khoản (VD: Quyền sở hữu trí tuệ sản phẩm)..."
                />
                <textarea
                  rows={2}
                  value={newClauseContent}
                  onChange={(e) => setNewClauseContent(e.target.value)}
                  placeholder="Nội dung chi tiết của điều khoản..."
                  className="w-full rounded-lg border border-line bg-surface p-2.5 text-xs text-ink focus:border-primary focus:outline-none"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" variant="secondary">
                    <Plus className="h-3.5 w-3.5" />
                    Thêm điều khoản
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Dynamic Fields & Validation Rules */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle>Trường dữ liệu động ({selected.dynamicFields.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-line bg-subtle/60 text-ink-secondary">
                    <tr>
                      <th className="px-3 py-2.5 font-semibold">Tên trường dữ liệu</th>
                      <th className="px-3 py-2.5 font-semibold">Quy tắc kiểm tra</th>
                      <th className="px-3 py-2.5 font-semibold">Quyền Đối tác</th>
                      <th className="px-3 py-2.5 text-right font-semibold">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {selected.dynamicFields.map((f) => (
                      <tr key={f.key}>
                        <td className="px-3 py-2.5 font-medium text-ink">
                          {f.label}{' '}
                          <span className="font-mono text-[10px] text-ink-muted">({f.key})</span>
                        </td>
                        <td className="px-3 py-2.5 text-ink-secondary">{f.validationRule}</td>
                        <td className="px-3 py-2.5">
                          {f.editableByPartner ? (
                            <span className="rounded bg-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">
                              Được phép điền
                            </span>
                          ) : (
                            <span className="rounded bg-subtle px-2 py-0.5 text-[11px] text-ink-secondary">
                              Chỉ nội bộ UED
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveDynamicField(f.key)}
                            className="rounded p-1 text-red-600 hover:bg-subtle cursor-pointer"
                            aria-label={`Xóa trường ${f.label}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <form onSubmit={handleAddDynamicField} className="grid grid-cols-1 gap-2.5 border-t border-line pt-4 sm:grid-cols-12">
                <Input
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder="Tên trường động mới..."
                  className="sm:col-span-5"
                />
                <Input
                  value={newFieldRule}
                  onChange={(e) => setNewFieldRule(e.target.value)}
                  placeholder="Quy tắc kiểm tra..."
                  className="sm:col-span-4"
                />
                <label className="flex items-center gap-1.5 text-xs text-ink-secondary sm:col-span-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newFieldPartner}
                    onChange={(e) => setNewFieldPartner(e.target.checked)}
                  />
                  Đối tác được điền
                </label>
                <div className="sm:col-span-12 flex justify-end">
                  <Button type="submit" size="sm">
                    <Plus className="h-3.5 w-3.5" />
                    Thêm trường dữ liệu động
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
