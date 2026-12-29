import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import type { ReactNode } from "react";

import {
  initialContracts,
  initialRequests,
  initialNotices,
  CREATOR_NAME,
} from "../mock/creatorData";

import type {
  CreatorContract,
  ClauseRequest,
  CreatorNotice,
} from "../types/creatorDemo";

import { nowText } from "../utils/creatorHelpers";

interface DemoState {
  contracts: CreatorContract[];
  requests: ClauseRequest[];
  notices: CreatorNotice[];
}

interface CreatorStore extends DemoState {
  saveContract: (
    contract: CreatorContract,
    action: string
  ) => string;

  addRequest: (
    request: Omit<ClauseRequest, "id" | "date" | "status">
  ) => void;

  markRead: (id?: string) => void;
}

const STORAGE_KEY = "clm-ued-creator-demo-v2";

const initialState: DemoState = {
  contracts: initialContracts,
  requests: initialRequests,
  notices: initialNotices,
};

function loadState(): DemoState {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);

    if (raw) {
      const data = JSON.parse(raw);

      if (
        Array.isArray(data.contracts) &&
        Array.isArray(data.requests) &&
        Array.isArray(data.notices)
      ) {
        return data;
      }
    }
  } catch {
    // Nếu không đọc được dữ liệu, dùng dữ liệu mẫu.
  }

  return initialState;
}

const CreatorContext = createContext<CreatorStore | null>(
  null
);

export function CreatorDemoProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [state, setState] = useState<DemoState>(loadState);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );
    } catch {
      // Bản demo vẫn có thể hoạt động nếu không lưu được.
    }
  }, [state]);

  function saveContract(
    contract: CreatorContract,
    action: string
  ) {
    const maxId = state.contracts.reduce(
      (max, item) =>
        Math.max(
          max,
          Number(item.id.split("-").at(-1)) || 0
        ),
      0
    );

    const id =
      contract.id ||
      `HD-${new Date().getFullYear()}-${String(maxId + 1).padStart(4, "0")}`;

    const updatedContract: CreatorContract = {
      ...contract,
      id,
      history: [
        {
          date: nowText(),
          actor: CREATOR_NAME,
          action,
        },
        ...contract.history,
      ],
    };

    setState((previous) => ({
      ...previous,

      contracts: previous.contracts.some(
        (item) => item.id === id
      )
        ? previous.contracts.map((item) =>
            item.id === id ? updatedContract : item
          )
        : [updatedContract, ...previous.contracts],

      notices: [
        {
          id: crypto.randomUUID(),
          type: "Cập nhật hồ sơ",
          title: `${id} — ${action}`,
          date: nowText(),
          read: false,
          contractId: id,
        },
        ...previous.notices,
      ],
    }));

    return id;
  }

  function addRequest(
    request: Omit<ClauseRequest, "id" | "date" | "status">
  ) {
    setState((previous) => ({
      ...previous,
      requests: [
        {
          ...request,
          id: crypto.randomUUID(),
          date: nowText(),
          status: "Chờ thẩm định ngoại lệ",
        },
        ...previous.requests,
      ],
    }));
  }

  function markRead(id?: string) {
    setState((previous) => ({
      ...previous,
      notices: previous.notices.map((notice) =>
        !id || notice.id === id
          ? { ...notice, read: true }
          : notice
      ),
    }));
  }

  return (
    <CreatorContext.Provider
      value={{
        ...state,
        saveContract,
        addRequest,
        markRead,
      }}
    >
      {children}
    </CreatorContext.Provider>
  );
}

export function useCreatorDemo() {
  const context = useContext(CreatorContext);

  if (!context) {
    throw new Error(
      "CreatorDemoProvider chưa được cấu hình"
    );
  }

  return context;
}