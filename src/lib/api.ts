import { getAuthToken } from "./auth";

export const API_BASE =
  import.meta.env.VITE_API_URL ?? "http://localhost:5000/api";

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: ApiOptions = {}
): Promise<T> {
  const { method = "GET", body, auth = false } = options;

  const headers: HeadersInit = {
    "Content-Type": "application/json"
  };

  if (auth) {
    const token = getAuthToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const contentType = res.headers.get("Content-Type") ?? "";
  const isJson = contentType.includes("application/json");

  if (!res.ok) {
    let message = res.statusText;
    if (isJson) {
      try {
        const data = (await res.json()) as { message?: string };
        if (data.message) message = data.message;
      } catch {
        // ignore parse error
      }
    }
    throw new Error(message || "Request failed");
  }

  if (!isJson) {
    // @ts-expect-error allow unknown for non-json
    return null;
  }

  return (await res.json()) as T;
}

