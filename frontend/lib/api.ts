export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api/v1";

export const BACKEND_ORIGIN =
  process.env.NEXT_PUBLIC_BACKEND_ORIGIN || "http://localhost:4000";

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  if (url.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN.replace(/\/$/, "")}${url}`;
  }
  return url;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message?: string;
  userMessage?: string;
  technicalMessage?: string;
  errorCode?: string;
  requestId?: string;
  statusCode?: number;
  errors?: string[];
  details?: Record<string, unknown>;
  timestamp?: string;
}

export class ApiError extends Error {
  readonly statusCode: number;
  readonly errorCode: string;
  readonly requestId?: string;
  readonly userMessage: string;
  readonly technicalMessage?: string;
  readonly details?: Record<string, unknown>;

  constructor(params: {
    statusCode?: number;
    errorCode?: string;
    requestId?: string;
    userMessage: string;
    technicalMessage?: string;
    details?: Record<string, unknown>;
  }) {
    super(params.userMessage);
    this.name = "ApiError";
    this.statusCode = params.statusCode ?? 500;
    this.errorCode = params.errorCode ?? "UNKNOWN_ERROR";
    this.requestId = params.requestId;
    this.userMessage = params.userMessage;
    this.technicalMessage = params.technicalMessage;
    this.details = params.details;
  }
}

export function extractErrorDisplay(
  err: unknown,
  fallbackUserMessage = "Terjadi kendala saat memproses permintaan.",
): { userMessage: string; technicalDetail?: string } {
  if (err instanceof ApiError) {
    const parts = [
      err.errorCode,
      `HTTP ${err.statusCode}`,
      err.requestId,
      err.technicalMessage && err.technicalMessage !== err.userMessage
        ? err.technicalMessage
        : undefined,
    ].filter(Boolean);
    return {
      userMessage: err.userMessage || fallbackUserMessage,
      technicalDetail: parts.length > 0 ? parts.join(" | ") : undefined,
    };
  }
  if (err instanceof Error) {
    return {
      userMessage: err.message || fallbackUserMessage,
    };
  }
  return { userMessage: fallbackUserMessage };
}

export async function publicFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.headers || {}),
      },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<T>;
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function publicPost<T>(
  path: string,
  body: Record<string, unknown>,
): Promise<{ ok: boolean; data?: T; message?: string }> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
    });
    const json = (await res.json()) as ApiEnvelope<T>;
    if (!res.ok || !json.success) {
      return {
        ok: false,
        message:
          json.userMessage ||
          json.message ||
          "Permintaan belum dapat diproses. Silakan periksa kembali isian Anda.",
      };
    }
    return { ok: true, data: json.data };
  } catch {
    return {
      ok: false,
      message:
        "Tidak dapat terhubung ke server sekolah. Periksa koneksi internet Anda lalu coba lagi.",
    };
  }
}
