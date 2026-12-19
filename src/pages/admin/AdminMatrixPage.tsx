import * as React from 'react';
import { GitBranch, Plus } from 'lucide-react';
import { useClm } from '@/context/ClmContext';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { FormField, Input } from '@/components/ui/FormControls';
import { HelpPopover } from '@/components/ui/HelpPopover';
import { formatCurrencyVnd } from '@/utils/format';

export function AdminMatrixPage() {
  const { approvalMatrix, updateMatrixRule, addMatrixRule } = useClm();
  const [category, setCategory] = React.useState('');
  const [minVal, setMinVal] = React.useState<number>(0);
  const [maxVal, setMaxVal] = React.useState<string>('100000000');
  const [approverTitle, setApproverTitle] = React.useState('Phó Hiệu trưởng phụ trách');
  const [slaDays, setSlaDays] = React.useState<number>(3);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !approverTitle.trim()) return;
    addMatrixRule({
      id: `mx-${Date.now()}`,
      contractCategory: category.trim(),
      templateCode: 'CUSTOM-RULE',
      minValueVnd: minVal,
      maxValueVnd: maxVal.trim() ? Number(maxVal) : null,
      approverTitle: approverTitle.trim(),
      requiresLegalReview: true,
      requiresFinanceReview: true,
      slaDays,
      active: true,
    });
    setCategory('');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Ma trận phân cấp phê duyệt</h1>
        <HelpPopover title="Cách hoạt động của Ma trận duyệt" align="start">
          <p>
            Hệ thống đối chiếu loại mẫu hợp đồng và tổng giá trị VNĐ để tự động xác định cấp ký duyệt (Hiệu trưởng / Phó
            Hiệu trưởng), yêu cầu thẩm định Pháp chế / KH-TC và hạn xử lý tiêu chuẩn (SLA).
          </p>
        </HelpPopover>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="h-4 w-4 text-primary" />
            Quy tắc phân cấp hiện hành ({approvalMatrix.length})
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line bg-subtle/60 text-xs text-ink-secondary">
                <tr>
                  <th className="px-5 py-3 font-semibold">Loại hợp đồng</th>
                  <th className="px-4 py-3 font-semibold">Ngưỡng giá trị (VNĐ)</th>
                  <th className="px-4 py-3 font-semibold">Cấp phê duyệt</th>
                  <th className="px-4 py-3 text-center font-semibold">Thẩm định Pháp lý</th>
                  <th className="px-4 py-3 text-center font-semibold">Thẩm định KH-TC</th>
                  <th className="px-4 py-3 text-center font-semibold">SLA (ngày)</th>
                  <th className="px-5 py-3 text-right font-semibold">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {approvalMatrix.map((rule) => (
                  <tr key={rule.id} className="hover:bg-subtle/40 transition-colors">
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-ink">{rule.contractCategory}</p>
                      <p className="font-mono text-[10px] text-ink-muted">{rule.templateCode}</p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap text-xs font-medium text-ink tabular-nums">
                      {formatCurrencyVnd(rule.minValueVnd)} →{' '}
                      {rule.maxValueVnd ? formatCurrencyVnd(rule.maxValueVnd) : 'Không giới hạn'}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-primary">{rule.approverTitle}</td>
                    <td className="px-4 py-3.5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Bắt buộc Pháp lý cho ${rule.contractCategory}`}
                        checked={rule.requiresLegalReview}
                        onChange={(e) =>
                          updateMatrixRule(rule.id, { requiresLegalReview: e.target.checked })
                        }
                        className="h-4 w-4 accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      <input
                        type="checkbox"
                        aria-label={`Bắt buộc KH-TC cho ${rule.contractCategory}`}
                        checked={rule.requiresFinanceReview}
                        onChange={(e) =>
                          updateMatrixRule(rule.id, { requiresFinanceReview: e.target.checked })
                        }
                        className="h-4 w-4 accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3.5 text-center text-xs font-semibold text-ink tabular-nums">
                      {rule.slaDays} ngày
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant={rule.active ? 'secondary' : 'outline'}
                        onClick={() => updateMatrixRule(rule.id, { active: !rule.active })}
                      >
                        {rule.active ? 'Đang áp dụng' : 'Tạm ngưng'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle>Thêm ngưỡng phân cấp mới</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <FormField label="Loại hợp đồng" htmlFor="mx-cat" required className="lg:col-span-2">
              <Input
                id="mx-cat"
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="VD: Hợp đồng hợp tác quốc tế"
              />
            </FormField>
            <FormField label="Từ giá trị (VNĐ)" htmlFor="mx-min">
              <Input
                id="mx-min"
                type="number"
                value={minVal}
                onChange={(e) => setMinVal(Number(e.target.value))}
                className="tabular-nums"
              />
            </FormField>
            <FormField label="Đến giá trị (để trống = không GH)" htmlFor="mx-max">
              <Input
                id="mx-max"
                type="number"
                value={maxVal}
                onChange={(e) => setMaxVal(e.target.value)}
                className="tabular-nums"
              />
            </FormField>
            <FormField label="SLA (ngày)" htmlFor="mx-sla">
              <Input
                id="mx-sla"
                type="number"
                min={1}
                max={15}
                value={slaDays}
                onChange={(e) => setSlaDays(Number(e.target.value) || 3)}
                className="tabular-nums"
              />
            </FormField>
            <FormField label="Chức danh cấp phê duyệt" htmlFor="mx-title" required className="sm:col-span-2 lg:col-span-4">
              <Input
                id="mx-title"
                required
                value={approverTitle}
                onChange={(e) => setApproverTitle(e.target.value)}
              />
            </FormField>
            <div className="flex items-end">
              <Button type="submit" className="w-full">
                <Plus className="h-4 w-4" />
                Thêm quy tắc
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
