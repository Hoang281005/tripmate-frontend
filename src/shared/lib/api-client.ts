import { useAuthStore } from "@/shared/stores/auth-store";
import type { ApiError, ApiResponse } from "@/shared/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

const NO_REFRESH_PATHS = new Set([
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/reset-password",
]);

let refreshPromise: Promise<string | null> | null = null;

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly timestamp: string;
  readonly path: string;
  readonly details: string | string[];
  readonly payload: ApiError;

  constructor(payload: ApiError) {
    const message = Array.isArray(payload.message)
      ? payload.message.join(", ")
      : payload.message;
    super(message || payload.error || "Request failed");
    this.name = "ApiClientError";
    this.statusCode = payload.statusCode;
    this.error = payload.error;
    this.timestamp = payload.timestamp;
    this.path = payload.path;
    this.details = payload.message;
    this.payload = payload;
  }
}

function normalizePath(path: string): string {
  return path.startsWith("/") ? path : `/${path}`;
}

function buildUrl(path: string): string {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, "");
  return `${normalizedBase}${normalizePath(path)}`;
}

async function runRefresh(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const res = await fetch(buildUrl("/auth/refresh"), {
          method: "POST",
          credentials: "include",
        });
        if (!res.ok) {
          useAuthStore.getState().clearSession();
          return null;
        }
        const body = (await res.json()) as ApiResponse<{ accessToken: string }>;
        const newToken = body.data?.accessToken ?? null;
        if (!newToken) {
          useAuthStore.getState().clearSession();
          return null;
        }
        useAuthStore.getState().setAccessToken(newToken);
        return newToken;
      } catch {
        useAuthStore.getState().clearSession();
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }
  return refreshPromise;
}

export async function refreshAccessToken(): Promise<string | null> {
  return runRefresh();
}

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
  hasRetried = false,
): Promise<ApiResponse<T>> {
  const normalizedPath = normalizePath(path);
  const headers = new Headers(options.headers);
  if (
    options.body !== undefined &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const accessToken = useAuthStore.getState().accessToken;
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(buildUrl(normalizedPath), {
    ...options,
    headers,
    credentials: "include",
  });

  if (
    response.status === 401 &&
    !hasRetried &&
    !NO_REFRESH_PATHS.has(normalizedPath)
  ) {
    const refreshedToken = await runRefresh();
    if (refreshedToken) {
      const retryHeaders = new Headers(options.headers);
      if (
        options.body !== undefined &&
        !(options.body instanceof FormData) &&
        !retryHeaders.has("Content-Type")
      ) {
        retryHeaders.set("Content-Type", "application/json");
      }
      retryHeaders.set("Authorization", `Bearer ${refreshedToken}`);
      return apiClient<T>(
        normalizedPath,
        { ...options, headers: retryHeaders },
        true,
      );
    }
  }

  if (!response.ok) {
    let errorPayload: ApiError;
    try {
      errorPayload = (await response.json()) as ApiError;
    } catch {
      errorPayload = {
        statusCode: response.status,
        message: response.statusText || "Request failed",
        error: response.statusText || "Error",
        timestamp: new Date().toISOString(),
        path: normalizedPath,
      };
    }
    throw new ApiClientError(errorPayload);
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  return (await response.json()) as ApiResponse<T>;
}
