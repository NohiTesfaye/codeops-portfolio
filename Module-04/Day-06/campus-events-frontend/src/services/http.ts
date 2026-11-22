import { tokenStore } from "@/lib/tokenStore";
import type { TokenPair } from "@/types/auth";

export const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

// The only place that calls fetch().
async function send(path: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_URL}${path}`, { cache: "no-store", ...init });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ApiError(
      "Cannot reach the Campus Events API. Is the backend running?",
      0,
    );
  }
}

async function toError(response: Response): Promise<ApiError> {
  let message = `Request failed (${response.status})`;
  try {
    const body = await response.json();
    if (body?.message) {
      message = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    }
  } catch {
    /* keep default message */
  }
  return new ApiError(message, response.status);
}

// Public request: no token needed.
export async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await send(path, init);
  if (!response.ok) throw await toError(response);
  return response.json() as Promise<T>;
}

function withBearer(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers);
  const token = tokenStore.getAccess();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return { ...init, headers };
}

// Only one refresh may run at a time. The backend rotates refresh tokens, so sending the same
// token twice would look like a replay and revoke the whole session.
let refreshing: Promise<boolean> | null = null;

export function refreshTokens(): Promise<boolean> {
  if (!refreshing) {
    refreshing = doRefresh().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function doRefresh(): Promise<boolean> {
  const refreshToken = tokenStore.getRefresh();
  if (!refreshToken) return false;
  try {
    const tokens = await request<TokenPair>("/auth/refresh", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    tokenStore.set(tokens);
    return true;
  } catch (err) {
    // Only a real rejection means the session is over (not "backend is down").
    if (err instanceof ApiError && err.status === 401) tokenStore.clear();
    return false;
  }
}

// Protected request: sends the access token; on 401 refreshes once and retries.
export async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  let response = await send(path, withBearer(init));
  if (response.status === 401 && (await refreshTokens())) {
    response = await send(path, withBearer(init));
  }
  if (!response.ok) throw await toError(response);
  return response.json() as Promise<T>;
}
