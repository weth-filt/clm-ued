import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "../hooks/useAuth";

import {
  partnerContracts,
  partnerInvites,
  partnerRequests,
} from "../mock/partnerData";

import type {
  PartnerInfo,
  PartnerReceipt,
  PartnerRequest,
  SharedContract,
} from "../types/partner";

type Session = {
  email: string;
  contractId: string;
  expiresAt: number;
};

type VerifyResult =
  | "ok"
  | "invalid"
  | "unavailable"
  | "disabled";

interface PartnerValue {
  demoMode: boolean;
  access: "guest" | "active" | "unavailable";

  contract: SharedContract | undefined;
  requests: PartnerRequest[];
  receipt: PartnerReceipt | null;

  verify: (
    email: string,
    code: string,
    otp: string
  ) => VerifyResult;

  logout: () => void;

  submitInfo: (
    id: string,
    info: PartnerInfo
  ) => PartnerReceipt | null;

  submitRequest: (
    id: string,
    clauseId: string,
    proposal: string,
    reason: string
  ) => PartnerReceipt | null;
}

const Context =
  createContext<PartnerValue | null>(null);

export function PartnerProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { demoMode } = useAuth();

  const [session, setSession] =
    useState<Session | null>(null);

  const [unavailable, setUnavailable] =
    useState(false);

  const [contracts, setContracts] =
    useState(partnerContracts);

  const [allRequests, setRequests] =
    useState(partnerRequests);

  const [receipt, setReceipt] =
    useState<PartnerReceipt | null>(null);

  const active = !!(
    demoMode &&
    session &&
    session.expiresAt > Date.now()
  );

  const contract = active
    ? contracts.find(
        (c) => c.id === session?.contractId
      )
    : undefined;

  useEffect(() => {
    if (!session) return;

    const timer = window.setTimeout(() => {
      setSession(null);
      setReceipt(null);
      setUnavailable(true);
    }, Math.max(0, session.expiresAt - Date.now()));

    return () => window.clearTimeout(timer);
  }, [session]);

  function logout() {
    setSession(null);
    setReceipt(null);
    setUnavailable(false);
  }

  function verify(
    email: string,
    code: string,
    otp: string
  ): VerifyResult {
    if (!demoMode) return "disabled";

    const invite = partnerInvites.find(
      (i) =>
        i.email === email.trim().toLowerCase() &&
        i.contractId === code.trim().toUpperCase() &&
        i.otp === otp.trim()
    );

    if (!invite) return "invalid";

    if (
      invite.revoked ||
      invite.expiresAt <= Date.now()
    ) {
      setSession(null);
      setReceipt(null);
      setUnavailable(true);

      return "unavailable";
    }

    setUnavailable(false);
    setReceipt(null);

    setSession({
      email: invite.email,
      contractId: invite.contractId,
      expiresAt: invite.expiresAt,
    });

    return "ok";
  }

  function allowed(id: string) {
    return (
      demoMode &&
      session?.contractId === id &&
      session.expiresAt > Date.now() &&
      contract?.id === id
    );
  }

  function record(
    id: string,
    kind: PartnerReceipt["kind"]
  ) {
    const next: PartnerReceipt = {
      id: "BN-" + crypto.randomUUID(),
      contractId: id,
      kind,
      date: new Date().toISOString(),
    };

    setReceipt(next);

    return next;
  }

  function submitInfo(
    id: string,
    input: PartnerInfo
  ) {
    const info = {
      organization: input.organization.trim(),
      taxCode: input.taxCode.trim(),
      bankAccount: input.bankAccount.trim(),
      representative: input.representative.trim(),
    };

    if (
      !allowed(id) ||
      contract?.status !== "waiting" ||
      !info.organization ||
      !info.representative ||
      !/^(\d{10}|\d{13})$/.test(info.taxCode) ||
      !/^\d{6,30}$/.test(info.bankAccount)
    ) {
      return null;
    }

    setContracts((old) =>
      old.map((c) =>
        c.id === id
          ? {
              ...c,
              info,
              status: "submitted",
            }
          : c
      )
    );

    return record(id, "info");
  }

  function submitRequest(
    id: string,
    clauseId: string,
    proposal: string,
    reason: string
  ) {
    if (
      !allowed(id) ||
      contract?.status === "approved" ||
      !contract?.clauses.some(
        (c) => c.id === clauseId
      ) ||
      !proposal.trim() ||
      !reason.trim()
    ) {
      return null;
    }

    setRequests((old) => [
      {
        id: crypto.randomUUID(),
        contractId: id,
        clauseId,
        proposal: proposal.trim(),
        reason: reason.trim(),
        date: new Date().toISOString(),
        status: "pending",
        response: "Chưa có phản hồi từ UED.",
      },
      ...old,
    ]);

    return record(id, "request");
  }

  return (
    <Context.Provider
      value={{
        demoMode,

        access: contract
          ? "active"
          : unavailable || (session && !active)
            ? "unavailable"
            : "guest",

        contract,

        requests: contract
          ? allRequests.filter(
              (r) => r.contractId === contract.id
            )
          : [],

        receipt:
          contract &&
          receipt?.contractId === contract.id
            ? receipt
            : null,

        verify,
        logout,
        submitInfo,
        submitRequest,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export function usePartner() {
  const value = useContext(Context);

  if (!value) {
    throw new Error("Thiếu PartnerProvider");
  }

  return value;
}