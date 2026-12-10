const PLACEHOLDER_HOSTS = ['your-backend-production-url.com'];

function isPlaceholderUrl(url: string) {
  return !url || PLACEHOLDER_HOSTS.some((host) => url.includes(host));
}

export function getApiBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ?? '';
  if (!isPlaceholderUrl(raw)) {
    return raw.replace(/\/$/, '');
  }

  // Next.js and Django run on separate ports during local development.
  // Keep production's same-origin behavior when no API URL is configured.
  return process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:8003' : '';
}

/** @deprecated Prefer getApiBaseUrl() inside client fetch handlers. */
export const API_BASE_URL = getApiBaseUrl();

export function buildApiUrl(path: string, params?: Record<string, string | number | boolean | undefined | null>) {
  const base = getApiBaseUrl().replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${base}${normalizedPath}`;

  if (!params) {
    return url;
  }

  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  return query ? `${url}?${query}` : url;
}

export function isNetworkFetchError(error: unknown): boolean {
  return error instanceof TypeError && /failed to fetch|networkerror|load failed/i.test(error.message);
}

export async function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  try {
    const response = await fetch(input, init);
    if (response.status === 401 && !/\/auth\/login\/?(?:\?|$)/.test(input) && typeof window !== 'undefined') {
      window.dispatchEvent(new Event('kriyohr:session-expired'));
    }
    return response;
  } catch (error) {
    if (isNetworkFetchError(error)) {
      throw new Error(
        `Cannot reach the KriyoHR API at ${getApiBaseUrl()}. Make sure the Django backend is running on port 8003.`
      );
    }
    throw error;
  }
}
