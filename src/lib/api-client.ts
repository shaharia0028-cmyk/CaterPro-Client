"use client";

import { authClient } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export class ApiClientError extends Error {
  constructor(
    message: string,
    public status: number,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

/** Browser-side call to the Express API with a fresh JWT. */
export async function clientApi<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) throw new ApiClientError("Please sign in again", 401);
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
      Authorization: `Bearer ${data.token}`,
    },
  });
  const body = (await res.json().catch(() => ({}))) as {
    message?: string;
    errors?: { field: string; message: string }[];
  };
  if (!res.ok) {
    const fields = Object.fromEntries((body.errors ?? []).map((e) => [e.field, e.message]));
    throw new ApiClientError(body.message ?? `Request failed (${res.status})`, res.status, fields);
  }
  return body as T;
}
