export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

const API_BASE = import.meta.env.VITE_API_BASE_URL && import.meta.env.PROD
  ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
  : '';

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url}`;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { json?: unknown } = {},
): Promise<T> {
  const { json, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  let body = rest.body;
  if (json !== undefined) {
    reqHeaders.set('Content-Type', 'application/json');
    body = JSON.stringify(json);
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...rest,
    body,
    headers: reqHeaders,
    credentials: 'include',
  });

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const errObj =
      data && typeof data === 'object' && 'error' in data
        ? (data as { error: { code?: string; message?: string; details?: unknown } }).error
        : null;
    throw new ApiError(
      response.status,
      errObj?.code ?? 'API_ERROR',
      errObj?.message ?? `Permintaan gagal (${response.status})`,
      errObj?.details,
    );
  }

  return data as T;
}
