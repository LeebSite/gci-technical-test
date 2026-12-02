import { clearStoredToken, getStoredToken } from "./auth";

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status: number;
}

export class ApiClientError extends Error implements ApiError {
  status: number;
  errors?: Record<string, string[]>;

  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
    this.errors = errors;
  }
}

type UnauthorizedListener = () => void;

let unauthorizedListener: UnauthorizedListener | null = null;

export function setUnauthorizedListener(listener: UnauthorizedListener | null): void {
  unauthorizedListener = listener;
}

function getApiBaseUrl(): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (!baseUrl) {
    throw new ApiClientError(
      "API base URL is not configured. Set NEXT_PUBLIC_API_BASE_URL in .env.local.",
      0
    );
  }

  return baseUrl.replace(/\/+$/, "");
}

interface RequestOptions {
  method: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions): Promise<T> {
  const baseUrl = getApiBaseUrl();
  const useAuth = options.auth ?? true;
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  if (useAuth) {
    const token = getStoredToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: options.method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new ApiClientError(
      "Unable to connect to the server. Please check your connection.",
      0
    );
  }

  let payload: Record<string, unknown> | null = null;
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    try {
      payload = (await response.json()) as Record<string, unknown>;
    } catch {
      payload = null;
    }
  }

  if (response.ok) {
    return payload as T;
  }

  const serverMessage =
    typeof payload?.message === "string" ? payload.message : undefined;
  const validationErrors =
    payload?.errors && typeof payload.errors === "object"
      ? (payload.errors as Record<string, string[]>)
      : undefined;

  if (response.status === 401) {
    if (useAuth) {
      clearStoredToken();
      unauthorizedListener?.();
    }
    throw new ApiClientError(
      serverMessage || "Your session has expired. Please log in again.",
      401
    );
  }

  if (response.status === 403) {
    throw new ApiClientError(
      serverMessage || "You do not have permission to perform this action.",
      403
    );
  }

  if (response.status === 404) {
    throw new ApiClientError(
      serverMessage || "The requested resource was not found.",
      404
    );
  }

  if (response.status === 422) {
    throw new ApiClientError(
      serverMessage || "The given data was invalid.",
      422,
      validationErrors
    );
  }

  if (response.status >= 500) {
    throw new ApiClientError(
      "A server error occurred. Please try again later.",
      response.status
    );
  }

  throw new ApiClientError(
    serverMessage || "An unexpected error occurred.",
    response.status,
    validationErrors
  );
}

export function apiGet<T>(path: string, auth = true): Promise<T> {
  return request<T>(path, { method: "GET", auth });
}

export function apiPost<T>(path: string, body?: unknown, auth = true): Promise<T> {
  return request<T>(path, { method: "POST", body, auth });
}

export function apiPut<T>(path: string, body: unknown, auth = true): Promise<T> {
  return request<T>(path, { method: "PUT", body, auth });
}

export function apiDelete<T>(path: string, auth = true): Promise<T> {
  return request<T>(path, { method: "DELETE", auth });
}
