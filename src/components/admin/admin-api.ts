"use client";

export interface AdminApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
  message?: string;
  error?: string;
  details?: Record<string, string[]>;
}

export async function adminFetch<T>(
  url: string,
  init?: RequestInit
): Promise<AdminApiResult<T>> {
  try {
    const response = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body ? { "Content-Type": "application/json" } : {}),
        ...(init?.headers ?? {}),
      },
      cache: "no-store",
    });

    if (response.status === 401) {
      return {
        ok: false,
        status: 401,
        error: "Session expired. Please sign in again at /admin/login.",
      };
    }

    const json = (await response.json()) as {
      success?: boolean;
      data?: T;
      message?: string;
      error?: string;
      details?: Record<string, string[]>;
    };

    if (!response.ok || !json.success) {
      return {
        ok: false,
        status: response.status,
        error: json.error || `Request failed (${response.status})`,
        details: json.details,
      };
    }

    return {
      ok: true,
      status: response.status,
      data: json.data,
      message: json.message,
    };
  } catch {
    return {
      ok: false,
      status: 0,
      error: "Network error — please check your connection.",
    };
  }
}
