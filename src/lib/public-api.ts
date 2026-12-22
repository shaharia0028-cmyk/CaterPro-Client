import "server-only";

const API_URL = process.env.NEXT_PUBLIC_API_URL!;

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Unauthenticated GET to the Express API for public data. */
export async function publicGet<T>(path: string, revalidate?: number): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, revalidate ? { next: { revalidate } } : { cache: "no-store" });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (body as { message?: string }).message ?? `API error ${res.status}`);
  return body as T;
}
