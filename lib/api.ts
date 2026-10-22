import { apiFetch, buildApiUrl } from '@/lib/apiBase';

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
    this.name = 'ApiError';
  }
}

function errorMessage(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== 'object') return fallback;
  const value = payload as { detail?: unknown; errors?: { msg?: string; loc?: unknown[] }[] };
  if (value.errors?.length) return value.errors.map(error => `${error.loc?.slice(1).join('.') || 'Input'}: ${error.msg || 'Invalid value'}`).join('; ');
  if (typeof value.detail === 'string') return value.detail;
  return fallback;
}

export async function apiRequest<T>(path: string, token: string | null, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (token) headers.set('Authorization', `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json');
  const response = await apiFetch(buildApiUrl(path), { ...options, headers });
  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => null);
    const fallback = response.status === 403 ? 'You do not have permission to perform this action.' : `Request failed (${response.status}). Please try again.`;
    throw new ApiError(errorMessage(payload, fallback), response.status);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.';
}
