export class ApiError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly details?: unknown;
  public readonly requestId?: string;
  public readonly retryable: boolean;

  constructor(
    status: number,
    code: string,
    message: string,
    details?: unknown,
    options?: { requestId?: string; retryable?: boolean },
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.details = details;
    this.requestId = options?.requestId;
    this.retryable =
      options?.retryable ?? (status === 0 || status === 408 || status === 429 || status >= 500);
  }
}

export function isRetryableApiError(err: unknown): boolean {
  if (err instanceof ApiError) {
    return err.retryable;
  }
  return false;
}

export function getFriendlyErrorMessage(
  err: unknown,
  fallback = 'Terjadi kesalahan. Silakan coba lagi.',
): string {
  if (err instanceof ApiError && err.message) {
    return err.message;
  }
  if (err instanceof Error && err.message) {
    if (/failed to fetch|networkerror|load failed/i.test(err.message)) {
      return 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.';
    }
    return err.message;
  }
  return fallback;
}

const API_BASE =
  import.meta.env.VITE_API_BASE_URL && import.meta.env.PROD
    ? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
    : '';

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_BASE}${url}`;
}

export interface ApiFetchOptions extends RequestInit {
  json?: unknown;
  timeoutMs?: number;
}

function fallbackStatusMessage(status: number): string {
  if (status === 401) return 'Sesi login Anda sudah berakhir. Silakan masuk kembali.';
  if (status === 403) return 'Anda tidak memiliki akses untuk tindakan ini.';
  if (status === 404) return 'Data yang diminta tidak ditemukan.';
  if (status === 408) return 'Permintaan melebihi batas waktu. Silakan coba lagi.';
  if (status === 413) return 'Ukuran data atau file melebihi batas maksimum.';
  if (status === 429) return 'Terlalu banyak permintaan. Coba lagi dalam beberapa detik.';
  if (status === 502 || status === 503 || status === 504) {
    return 'Server sedang sibuk atau memulai ulang. Silakan coba beberapa saat lagi.';
  }
  if (status >= 500) return 'Terjadi gangguan sementara pada server. Silakan coba lagi.';
  return `Permintaan gagal (${status}).`;
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const { json, headers, timeoutMs = 15_000, signal: externalSignal, ...rest } = options;
  const reqHeaders = new Headers(headers);

  let body = rest.body;
  if (json !== undefined) {
    reqHeaders.set('Content-Type', 'application/json');
    body = JSON.stringify(json);
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId =
    timeoutMs > 0
      ? window.setTimeout(() => {
          timedOut = true;
          controller.abort();
        }, timeoutMs)
      : null;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...rest,
      body,
      headers: reqHeaders,
      credentials: 'include',
      signal: controller.signal,
    });
  } catch (err) {
    if (timedOut) {
      throw new ApiError(
        408,
        'TIMEOUT',
        'Permintaan melebihi batas waktu. Periksa koneksi Anda lalu coba lagi.',
        undefined,
        { retryable: true },
      );
    }
    if (externalSignal?.aborted) {
      throw err;
    }
    const isOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    throw new ApiError(
      0,
      'NETWORK_ERROR',
      isOffline
        ? 'Koneksi internet terputus. Periksa jaringan Anda lalu coba lagi.'
        : 'Tidak dapat terhubung ke server. Periksa koneksi Anda lalu coba lagi.',
      undefined,
      { retryable: true },
    );
  } finally {
    if (timeoutId !== null) window.clearTimeout(timeoutId);
    if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
  }

  const contentType = response.headers.get('content-type') ?? '';
  const headerRequestId = response.headers.get('x-request-id') ?? undefined;
  let data: unknown = null;

  try {
    if (contentType.includes('application/json')) {
      data = await response.json();
    } else {
      data = await response.text();
    }
  } catch {
    data = null;
  }

  if (!response.ok) {
    const errObj =
      data && typeof data === 'object' && 'error' in data
        ? (
            data as {
              error: {
                code?: string;
                message?: string;
                details?: unknown;
                requestId?: string;
              };
            }
          ).error
        : null;

    throw new ApiError(
      response.status,
      errObj?.code ??
        (response.status >= 500
          ? 'SERVICE_UNAVAILABLE'
          : response.status === 429
            ? 'RATE_LIMITED'
            : 'API_ERROR'),
      errObj?.message || fallbackStatusMessage(response.status),
      errObj?.details,
      {
        requestId: errObj?.requestId ?? headerRequestId,
        retryable: response.status === 408 || response.status === 429 || response.status >= 500,
      },
    );
  }

  return data as T;
}
