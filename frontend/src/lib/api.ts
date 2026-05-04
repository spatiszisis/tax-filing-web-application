import { tokens } from "./tokens";

export const API_BASE = "/api/v1";

export class ApiError extends Error {
  status: number;
  body: unknown;
  constructor(status: number, body: unknown, message?: string) {
    super(message ?? `Request failed with status ${status}`);
    this.status = status;
    this.body = body;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

async function attemptRefresh(): Promise<boolean> {
  const refresh = tokens.getRefresh();
  if (!refresh) return false;

  const resp = await fetch(`${API_BASE}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refresh }),
  });

  if (!resp.ok) {
    tokens.clear();
    return false;
  }
  const data = (await resp.json()) as { access_token: string };
  tokens.setAccess(data.access_token);
  return true;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;

  const requestHeaders: Record<string, string> = {
    "Content-Type": "application/json",
    ...(headers as Record<string, string> | undefined),
  };
  if (auth) {
    const access = tokens.getAccess();
    if (access) requestHeaders.Authorization = `Bearer ${access}`;
  }

  const resp = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: requestHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (resp.status === 401 && auth) {
    const refreshed = await attemptRefresh();
    if (refreshed) {
      return apiRequest<T>(path, { ...options });
    }
  }

  if (!resp.ok) {
    let parsed: unknown = null;
    try {
      parsed = await resp.json();
    } catch {
      // ignore — body wasn't JSON
    }
    throw new ApiError(resp.status, parsed);
  }

  if (resp.status === 204) return undefined as T;
  return (await resp.json()) as T;
}

export async function* streamApiPost(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): AsyncGenerator<string, void, void> {
  const doFetch = (): Promise<Response> => {
    const access = tokens.getAccess();
    return fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(access ? { Authorization: `Bearer ${access}` } : {}),
      },
      body: JSON.stringify(body),
      signal,
    });
  };

  let resp = await doFetch();

  if (resp.status === 401) {
    const refreshed = await attemptRefresh();
    if (refreshed) resp = await doFetch();
  }

  if (!resp.ok || !resp.body) {
    let parsed: unknown = null;
    try {
      parsed = await resp.json();
    } catch {
      /* ignore */
    }
    throw new ApiError(resp.status, parsed);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      yield decoder.decode(value, { stream: true });
    }
    const tail = decoder.decode();
    if (tail) yield tail;
  } finally {
    reader.releaseLock();
  }
}
