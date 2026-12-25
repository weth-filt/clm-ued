import type { AssignableRole, StaffRoleAssignment } from '../types/dynamic';
export interface PermissionDefinition { id: string; label: string }
export interface RolePermissions { basic: PermissionDefinition[]; optional: PermissionDefinition[] }
const p = (id: string, label: string): PermissionDefinition => ({id,label});
/**
 * One source of truth for the CLM access matrix.
 * Basic = inherent to the selected role; optional = explicitly granted by Admin.
 * Additional grants cannot change the role, expand its workflow stage, or bypass scope.
 */
export const ROLE_PERMISSIONS: Record<AssignableRole, RolePermissions> = {
  unassigned: {basic:[],optional:[]},
  admin: {basic:[],optional:[]}, // Account administration uses its own server-side guard.
  creator: {
    basic: [
      p('contract.read','Xem và theo dõi hợp đồng thuộc phạm vi được giao'),
      p('contract.create','Khởi tạo hợp đồng, chọn mẫu hoặc đăng ký mẫu đối tác'),
      p('contract.draft.edit','Nhập, sửa bản nháp và hồ sơ bị trả lại'),
      p('contract.invite','Mời đối tác nhập thông tin bằng liên kết/OTP'),
      p('contract.exception.request','Đề nghị ngoại lệ điều khoản'),
      p('contract.submit','Gửi hồ sơ thẩm định'),
      p('milestone.read','Theo dõi mốc nghĩa vụ và nhắc hạn của hồ sơ'),
    ],
    optional: [
      p('milestone.create','Thêm mốc nghiệm thu, thanh toán hoặc thanh lý'),
      p('milestone.complete','Ghi nhận hoàn tất mốc và chứng từ tham chiếu (không chi tiền)'),
    ],
  },
  reviewer: {
    basic: [
      p('contract.read','Xem hồ sơ hợp đồng được phân công thẩm định'),
      p('contract.review','Rà soát nội dung, trường dữ liệu và điều khoản'),
      p('contract.exception.review','Xem xét và xử lý đề nghị ngoại lệ'),
      p('contract.return','Trả hồ sơ kèm lý do, yêu cầu chỉnh sửa'),
      p('contract.forward','Chuyển hồ sơ đủ điều kiện sang người duyệt'),
    ],
    optional: [p('milestone.read','Xem mốc nghĩa vụ của hồ sơ được phân công (chỉ đọc)')],
  },
  approver: {
    basic: [
      p('contract.read','Xem hồ sơ trình duyệt thuộc phạm vi được giao'),
      p('contract.approve','Phê duyệt đúng thẩm quyền, loại, giá trị và phiên bản'),
      p('contract.reject','Từ chối phê duyệt kèm lý do'),
    ],
    optional: [
      p('report.read','Tra cứu báo cáo, sổ đăng ký và xuất báo cáo trong phạm vi'),
      p('milestone.read','Xem mốc nghĩa vụ của hồ sơ được phân công (chỉ đọc)'),
      p('hemis.sync','Đồng bộ hồ sơ đã duyệt sang HEMIS theo thẩm quyền'),
    ],
  },
  manager: {
    basic: [
      p('template.read','Xem danh mục mẫu và cấu hình nghiệp vụ'),
      p('template.create','Tạo mẫu hợp đồng và cấu hình phiên bản'),
      p('template.update','Chỉnh sửa mẫu, điều khoản, trường nhập liệu'),
      p('workflow.configure','Cấu hình ma trận/luồng phê duyệt theo quy định'),
    ],
    optional: [p('template.delete','Xóa mẫu hợp đồng trong phạm vi được cấp')],
  },
  partner: {
    basic: [
      p('partner.invited.read','Truy cập hồ sơ được mời sau xác thực'),
      p('partner.fields.edit','Điền các trường được phép của bên đối tác'),
      p('partner.exception.request','Gửi đề nghị ngoại lệ điều khoản'),
      p('partner.status.read','Theo dõi trạng thái được chia sẻ'),
    ],
    optional: [], // No additional business role permissions for partners.
  },
};
export function effectivePermissionIds(role: AssignableRole, assignment?: StaffRoleAssignment | null): string[] {
  if(role==='admin'||role==='unassigned'||assignment?.active===false) return [];
  const policy=ROLE_PERMISSIONS[role];
  const allowed=new Set(policy.optional.map(x=>x.id));
  const extra=assignment?.assignedRole===role ? assignment.extraPermissions??[] : [];
  return [...policy.basic.map(x=>x.id),...extra.filter(x=>allowed.has(x))];
}
export function hasPermission(role: AssignableRole, assignment: StaffRoleAssignment | undefined, id: string): boolean {
  return effectivePermissionIds(role,assignment).includes(id);
}
