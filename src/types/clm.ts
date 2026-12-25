export type UserRole = 'creator' | 'reviewer' | 'approver' | 'admin' | 'manager' | 'partner';

export type ContractStatus =
  | 'draft'
  | 'waiting_partner'
  | 'pending_review'
  | 'needs_revision'
  | 'pending_approval'
  | 'approved'
  | 'signed'
  | 'in_progress'
  | 'rejected'
  | 'liquidated';

export type ContractSourceType = 'ued_template' | 'partner_template';

export type PriorityLevel = 'normal' | 'high' | 'urgent';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  employeeCode: string;
  role: UserRole;
  roleLabel: string;
  unitId: string;
  unitName: string;
  title: string;
  status: 'active' | 'locked';
  lastLogin: string;
  username?: string;
  managedAccount?: boolean;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  headName: string;
  memberCount: number;
  active: boolean;
}

export interface ClauseAlternative {
  id: string;
  label: string;
  content: string;
}

export interface ContractClause {
  id: string;
  code: string;
  title: string;
  content: string;
  locked: boolean;
  modifiedFromStandard?: boolean;
  previousContent?: string;
  alternativeOptions?: ClauseAlternative[];
}

export interface TemplateDynamicField {
  key: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea' | 'tax_id' | 'bank_account';
  required: boolean;
  editableByPartner: boolean;
  validationRule: string;
  placeholder: string;
}

export interface ContractTemplate {
  id: string;
  code: string;
  name: string;
  shortName: string;
  category: string;
  version: string;
  isTestMock: boolean;
  contractNumberSuffix?: string;
  isoFormCode?: string;
  legalBases?: string[];
  partyARoleLabel?: string;
  partyBRoleLabel?: string;
  signaturePartyATitle?: string;
  signaturePartyBTitle?: string;
  workflowFormsNote?: string;
  description: string;
  applicableUnits: string;
  defaultThresholdLabel: string;
  fixedClauses: ContractClause[];
  dynamicFields: TemplateDynamicField[];
  active: boolean;
  updatedAt: string;
  updatedBy: string;
}

export interface PartnerInfo {
  name: string;
  representative: string;
  position: string;
  taxId: string;
  address: string;
  email: string;
  phone: string;
  bankAccount: string;
  bankName: string;
}

export interface PartnerInvite {
  token: string;
  otpCode: string;
  expiresAt: string;
  sentAt: string;
  partnerEmail: string;
  verified: boolean;
  submittedByPartner: boolean;
}

export interface ExceptionRequest {
  id: string;
  clauseId: string;
  clauseCode: string;
  clauseTitle: string;
  requestedBy: string;
  requestedByRole: 'partner' | 'creator';
  requestedAt: string;
  reason: string;
  proposedContent: string;
  status: 'pending' | 'accepted' | 'rejected';
  resolvedBy?: string;
  resolvedAt?: string;
  resolutionNote?: string;
}

export interface VersionDiffItem {
  field: string;
  before: string;
  after: string;
}

export interface ContractVersion {
  version: string;
  createdAt: string;
  authorName: string;
  authorRole: string;
  summary: string;
  changes: VersionDiffItem[];
}

export interface TimelineEvent {
  id: string;
  fromStatus?: ContractStatus;
  toStatus: ContractStatus;
  actorName: string;
  actorRole: string;
  timestamp: string;
  version: string;
  reason?: string;
}

export type ObligationType = 'acceptance' | 'payment_record' | 'liquidation';
export type ObligationStatus = 'upcoming' | 'due_soon' | 'overdue' | 'completed';

export interface ContractObligation {
  id: string;
  contractId: string;
  contractCode: string;
  contractTitle: string;
  unitName: string;
  type: ObligationType;
  title: string;
  dueDate: string;
  amountVnd?: number;
  status: ObligationStatus;
  referenceDocNo?: string;
  completedAt?: string;
  note?: string;
}

export interface PartnerFileAttachment {
  name: string;
  sizeKb: number;
  uploadedAt: string;
  note: string;
}

export interface Contract {
  id: string;
  code: string;
  title: string;
  templateId: string;
  templateName: string;
  category: string;
  sourceType: ContractSourceType;
  partnerFileAttachment?: PartnerFileAttachment;
  unitId: string;
  unitName: string;
  creatorId: string;
  creatorName: string;
  reviewerId: string;
  reviewerName: string;
  approverId: string;
  approverName: string;
  approvalLevelLabel: string;
  status: ContractStatus;
  priority: PriorityLevel;
  version: string;
  createdAt: string;
  updatedAt: string;
  startDate: string;
  endDate: string;
  signedDate?: string;
  valueVnd: number;
  valueInWords: string;
  partner: PartnerInfo;
  dynamicData: Record<string, string>;
  clauses: ContractClause[];
  partnerInvite?: PartnerInvite;
  exceptionRequests: ExceptionRequest[];
  versions: ContractVersion[];
  timeline: TimelineEvent[];
  reviewNote?: string;
  rejectionReason?: string;
}

export interface ApprovalMatrixRule {
  id: string;
  contractCategory: string;
  templateCode: string;
  minValueVnd: number;
  maxValueVnd: number | null;
  approverTitle: string;
  requiresLegalReview: boolean;
  requiresFinanceReview: boolean;
  slaDays: number;
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: string;
  action: string;
  targetType: 'Hợp đồng' | 'Mẫu hợp đồng' | 'Tài khoản' | 'Ma trận duyệt' | 'Cổng đối tác';
  targetCode: string;
  version: string;
  ipAddress: string;
  detail: string;
  immutableHash: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  severity: 'info' | 'warning' | 'danger' | 'success';
  targetRoute: string;
  roles: UserRole[];
}
