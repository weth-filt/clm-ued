export const AUTH_TOKEN_KEY = "clm_auth_token";
export const AUTH_SESSION_KEY = "clm_auth_session";

export class ApiError extends Error {
  status: number;
  isOffline: boolean;

  constructor(message: string, status = 500, isOffline = false) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.isOffline = isOffline;
  }
}

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) {
      sessionStorage.setItem(AUTH_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(AUTH_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction errors
  }
}

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  token?: string | null;
  headers?: Record<string, string>;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  const { method = "GET", body, token = getStoredToken(), headers = {} } = options;
  const reqHeaders: Record<string, string> = {
    Accept: "application/json",
    ...headers,
  };

  if (body !== undefined) {
    reqHeaders["Content-Type"] = "application/json";
  }

  if (token && !token.startsWith("demo_")) {
    reqHeaders.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers: reqHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Không kết nối được máy chủ API.", 0, true);
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    // Protects against SPA HTML rewrite on static hosts (e.g. Vercel)
    throw new ApiError("Máy chủ API không khả dụng trên môi trường tĩnh.", 503, true);
  }

  const payload = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const message =
      typeof payload.message === "string" && payload.message.trim()
        ? payload.message
        : `Yêu cầu thất bại (HTTP ${response.status}).`;
    throw new ApiError(message, response.status, false);
  }

  return payload as T;
}
