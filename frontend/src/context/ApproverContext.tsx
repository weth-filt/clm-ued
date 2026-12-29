import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import {
  approvalContracts,
  approvalNotices,
  APPROVER_NAME,
} from "../mock/approverData";

import type {
  ApprovalContract,
  ApprovalNotice,
  ApprovalResult,
} from "../types/approver";

interface ApproverContextValue {
  userName: string;

  contracts: ApprovalContract[];

  notices: ApprovalNotice[];

  decide: (
    id: string,
    result: ApprovalResult,
    note: string
  ) => boolean;

  markRead: (id: string) => void;
}

const ApproverContext =
  createContext<ApproverContextValue | null>(null);

export function ApproverProvider({
  children,
  userName = APPROVER_NAME,
}: {
  children: ReactNode;
  userName?: string;
}) {
  const [contracts, setContracts] =
    useState(approvalContracts);

  const [notices, setNotices] =
    useState(approvalNotices);

  function decide(
    id: string,
    result: ApprovalResult,
    note: string
  ) {
    const text = note.trim();

    // Từ chối hoặc trả hồ sơ phải có lý do
    if (result !== "approved" && !text) {
      return false;
    }

    // Không xử lý lại hồ sơ đã có quyết định
    if (
      !contracts.some(
        (item) =>
          item.id === id && !item.decision
      )
    ) {
      return false;
    }

    const decision = {
      result,
      actor: userName,
      date: new Date().toISOString(),
      note: text,
    };

    setContracts((previous) =>
      previous.map((item) =>
        item.id === id && !item.decision
          ? { ...item, decision }
          : item
      )
    );

    return true;
  }

  function markRead(id: string) {
    setNotices((previous) =>
      previous.map((item) =>
        item.id === id
          ? { ...item, read: true }
          : item
      )
    );
  }

  return (
    <ApproverContext.Provider
      value={{
        userName,
        contracts,
        notices,
        decide,
        markRead,
      }}
    >
      {children}
    </ApproverContext.Provider>
  );
}

export function useApprover() {
  const value = useContext(ApproverContext);

  if (!value) {
    throw new Error(
      "Thiếu ApproverProvider"
    );
  }

  return value;
}