import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type {
  ManagedTemplate,
  TemplateField,
  StandardClause,
  ReminderConfig,
  AuditEntry,
} from "../types/manager";

import {
  initialTemplates,
  initialClauses,
  initialReminder,
  initialAudit,
  MANAGER_NAME,
} from "../mock/managerData";

interface ManagerState {
  templates: ManagedTemplate[];
  clauses: StandardClause[];
  thresholds: Record<string, number>;
  reminder: ReminderConfig;
  audit: AuditEntry[];
}

interface ManagerValue extends ManagerState {
  userName: string;

  addTemplate: (
    id: string,
    name: string
  ) => boolean;

  publish: (
    id: string,
    fields: TemplateField[],
    clauses: StandardClause[],
    note: string
  ) => boolean;

  restore: (
    id: string,
    number: string
  ) => void;

  saveClause: (
    clause: StandardClause,
    editing: boolean
  ) => boolean;

  saveThreshold: (
    id: string,
    value: number
  ) => boolean;

  saveReminder: (
    value: ReminderConfig
  ) => boolean;
}

const Context =
  createContext<ManagerValue | null>(null);

const now = () => new Date().toISOString();

export function ManagerProvider({
  children,
  userName = MANAGER_NAME,
}: {
  children: ReactNode;
  userName?: string;
}) {
  const [state, setState] = useState<ManagerState>({
    templates: initialTemplates,
    clauses: initialClauses,
    thresholds: {},
    reminder: initialReminder,
    audit: initialAudit,
  });

  function update(
    event: string,
    action: string,
    target: string,
    fn: (old: ManagerState) => ManagerState
  ) {
    const log: AuditEntry = {
      id: "LOG-" + crypto.randomUUID(),
      date: now(),
      actor: userName,
      event,
      action,
      target,
    };

    setState((old) => ({
      ...fn(old),
      audit: [log, ...old.audit],
    }));
  }

  function addTemplate(id: string, name: string) {
    id = id.trim().toUpperCase();
    name = name.trim();

    if (
      !id ||
      !name ||
      state.templates.some((t) => t.id === id)
    ) {
      return false;
    }

    update(
      "TEMPLATE_CREATE",
      "Thêm mẫu hợp đồng",
      id,
      (old) => ({
        ...old,
        templates: [
          ...old.templates,
          {
            id,
            name,
            activeVersion: "v1.0",
            updated: now(),
            versions: [
              {
                number: "v1.0",
                date: now(),
                note: "Khởi tạo mẫu",
                fields: [
                  {
                    id: "title",
                    name: "Tên hợp đồng",
                    type: "text",
                    rule: "Tối đa 250 ký tự",
                    owner: "creator",
                    required: true,
                  },
                ],
                fixedClauses: [],
              },
            ],
          },
        ],
      })
    );

    return true;
  }

  function publish(
    id: string,
    fields: TemplateField[],
    clauses: StandardClause[],
    note: string
  ) {
    if (
      !state.templates.some((t) => t.id === id) ||
      !fields.length ||
      fields.some(
        (f) => !f.name.trim() || !f.rule.trim()
      ) ||
      new Set(
        fields.map((f) =>
          f.name.trim().toLowerCase()
        )
      ).size !== fields.length ||
      !note.trim()
    ) {
      return false;
    }

    update(
      "TEMPLATE_PUBLISH",
      "Phát hành phiên bản mẫu",
      id,
      (old) => ({
        ...old,
        templates: old.templates.map((t) => {
          if (t.id !== id) return t;

          const max = Math.max(
            ...t.versions.map((v) =>
              Number(
                v.number.slice(1).split(".")[0]
              )
            )
          );

          const number = "v" + (max + 1) + ".0";

          return {
            ...t,
            updated: now(),
            activeVersion: number,
            versions: [
              {
                number,
                date: now(),
                note: note.trim(),
                fields: fields.map((f) => ({
                  ...f,
                })),
                fixedClauses: clauses.map((c) => ({
                  ...c,
                })),
              },
              ...t.versions,
            ],
          };
        }),
      })
    );

    return true;
  }

  function restore(id: string, number: string) {
    if (
      !state.templates.some(
        (t) =>
          t.id === id &&
          t.activeVersion !== number &&
          t.versions.some(
            (v) => v.number === number
          )
      )
    ) {
      return;
    }

    update(
      "TEMPLATE_RESTORE",
      "Khôi phục phiên bản mẫu",
      id + " / " + number,
      (old) => ({
        ...old,
        templates: old.templates.map((t) =>
          t.id === id
            ? {
                ...t,
                activeVersion: number,
                updated: now(),
              }
            : t
        ),
      })
    );
  }

  function saveClause(
    clause: StandardClause,
    editing: boolean
  ) {
    const value = {
      ...clause,
      id: clause.id.trim().toUpperCase(),
      name: clause.name.trim(),
      content: clause.content.trim(),
      group: clause.group.trim(),
    };

    if (
      !value.id ||
      !value.name ||
      !value.content ||
      !value.group ||
      state.clauses.some(
        (c) => c.id === value.id
      ) !== editing
    ) {
      return false;
    }

    update(
      "CLAUSE_SAVE",
      editing
        ? "Cập nhật điều khoản chuẩn"
        : "Thêm điều khoản chuẩn",
      value.id,
      (old) => ({
        ...old,
        clauses: editing
          ? old.clauses.map((c) =>
              c.id === value.id ? value : c
            )
          : [...old.clauses, value],
      })
    );

    return true;
  }

  function saveThreshold(
    id: string,
    value: number
  ) {
    if (
      !Number.isSafeInteger(value) ||
      value < 0 ||
      !state.templates.some((t) => t.id === id)
    ) {
      return false;
    }

    update(
      "WORKFLOW_UPDATE",
      "Lưu cấu hình quy trình",
      id,
      (old) => ({
        ...old,
        thresholds: {
          ...old.thresholds,
          [id]: value,
        },
      })
    );

    return true;
  }

  function saveReminder(value: ReminderConfig) {
    if (
      ![
        value.first,
        value.second,
        value.urgent,
      ].every(
        (n) => Number.isInteger(n) && n > 0
      ) ||
      !(
        value.first > value.second &&
        value.second > value.urgent
      ) ||
      !(value.portal || value.email || value.weekly)
    ) {
      return false;
    }

    update(
      "REMINDER_UPDATE",
      "Cập nhật cấu hình nhắc thời hạn",
      "CFG-DEADLINE",
      (old) => ({
        ...old,
        reminder: { ...value },
      })
    );

    return true;
  }

  return (
    <Context.Provider
      value={{
        ...state,
        userName,
        addTemplate,
        publish,
        restore,
        saveClause,
        saveThreshold,
        saveReminder,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function useManager() {
  const context = useContext(Context);

  if (!context) {
    throw new Error("Thiếu ManagerProvider");
  }

  return context;
}