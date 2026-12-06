import type { ApiEnvelope } from "./api";

const INTERNAL_API_BASE =
  process.env.INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:4000/api/v1";

export async function serverFetch<T>(
  path: string,
  timeoutMs = 3500,
): Promise<T | null> {
  try {
    const res = await fetch(`${INTERNAL_API_BASE}${path}`, {
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}
