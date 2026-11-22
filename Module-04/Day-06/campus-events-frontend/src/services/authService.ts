import type { AuthUser, TokenPair } from "@/types/auth";
import { tokenStore } from "@/lib/tokenStore";
import { authRequest, request } from "./http";

const JSON_HEADERS = { "Content-Type": "application/json" };

export function register(email: string, password: string): Promise<AuthUser> {
  return request<AuthUser>("/auth/register", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ email, password }),
  });
}

export async function login(email: string, password: string): Promise<AuthUser> {
  const tokens = await request<TokenPair>("/auth/login", {
    method: "POST",
    headers: JSON_HEADERS,
    body: JSON.stringify({ email, password }),
  });
  tokenStore.set(tokens);
  return getMe();
}

export function getMe(): Promise<AuthUser> {
  return authRequest<AuthUser>("/auth/me");
}

export async function logout(): Promise<void> {
  try {
    await authRequest("/auth/logout", { method: "POST" });
  } catch {
    /* even if the server call fails, forget the tokens locally */
  } finally {
    tokenStore.clear();
  }
}
