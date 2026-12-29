export type FieldType =
  | "text"
  | "number"
  | "date"
  | "email";

export interface TemplateField {
  id: string;
  name: string;
  type: FieldType;
  rule: string;
  owner: "creator" | "partner";
  required: boolean;
}

export interface StandardClause {
  id: string;
  name: string;
  group: string;
  permission: "locked" | "review";
  content: string;
}

export interface TemplateVersion {
  number: string;
  date: string;
  note: string;
  fields: TemplateField[];
  fixedClauses: StandardClause[];
}

export interface ManagedTemplate {
  id: string;
  name: string;
  activeVersion: string;
  updated: string;
  versions: TemplateVersion[];
}

export interface ReminderConfig {
  first: number;
  second: number;
  urgent: number;
  portal: boolean;
  email: boolean;
  weekly: boolean;
}

export interface AuditEntry {
  id: string;
  date: string;
  actor: string;
  event: string;
  action: string;
  target: string;
}

export interface ReportRow {
  year: string;
  unit: string;
  templateId: string;
  total: number;
  processing: number;
  approved: number;
  returned: number;
  reviewed: number;
  reviewDays: number;
  standard: number;
  expiring: number;
}

export function activeVersion(
  template: ManagedTemplate
) {
  return template.versions.find(
    (v) => v.number === template.activeVersion
  )!;
}

export function managerDate(date: string) {
  return new Date(date).toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    dateStyle: "short",
    timeStyle: "short",
  });
}