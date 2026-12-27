import type { ApiError, ApiResponse } from "@/shared/types/api";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly error: string;
  readonly timestamp: string;
  readonly path: string;
  readonly details: string | string[];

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
  }
}

function buildUrl(path: string): string {
  const normalizedBase = API_BASE_URL.replace(/\/+$/, "");
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${normalizedBase}${normalizedPath}`;
}

export async function apiClient<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const headers = new Headers(options.headers);
  if (
    options.body !== undefined &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(buildUrl(path), {
    ...options,
    headers,
    credentials: "include",
  });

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
        path,
      };
    }
    throw new ApiClientError(errorPayload);
  }

  if (response.status === 204) {
    return { data: undefined as T };
  }

  return (await response.json()) as ApiResponse<T>;
}
