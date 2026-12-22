import "server-only";
import { headers } from "next/headers";
import { auth } from "./auth";
import { ApiError } from "./public-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

/**
 * Server-side call to the Express API. Fetches a fresh BetterAuth JWT for the
 * current session and sends it as a Bearer token.
 */
export async function serverApi<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const { token } = await auth.api.getToken({ headers: await headers() });
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      Authorization: `Bearer ${token}`,
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { message?: string }).message ?? `API error ${res.status}`);
  return data as T;
}
