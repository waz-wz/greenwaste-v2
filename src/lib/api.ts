const rawBase = process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:8000';

export const API_BASE_URL = rawBase.replace(/\/+$/, '');
export const WS_BASE_URL = API_BASE_URL.replace(/^http/, 'ws');

export class ApiError extends Error {
  readonly status: number;
  readonly code: string | null;

  constructor(message: string, status: number, code: string | null = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export function adminHeaders(): Record<string, string> {
  const key = process.env.NEXT_PUBLIC_ADMIN_API_KEY;
  return key ? { 'X-Admin-Key': key } : {};
}

async function readError(response: Response): Promise<ApiError> {
  try {
    const body = await response.json();
    const message = body?.error?.message ?? body?.detail ?? response.statusText;
    const code = body?.error?.code ?? null;
    return new ApiError(String(message), response.status, code);
  } catch {
    return new ApiError(response.statusText || 'Request failed', response.status);
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (init.body) headers['Content-Type'] = 'application/json';
  Object.assign(headers, adminHeaders(), init.headers);

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    cache: 'no-store',
  });

  if (!response.ok) {
    throw await readError(response);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
