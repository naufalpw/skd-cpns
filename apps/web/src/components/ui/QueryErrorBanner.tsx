import { AlertCircle, RefreshCw } from 'lucide-react';
import { getFriendlyErrorMessage } from '../../api/client';

interface QueryErrorBannerProps {
  error: unknown;
  title?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export function QueryErrorBanner({
  error,
  title = 'Gagal memuat data',
  onRetry,
  retrying = false,
  className = '',
}: QueryErrorBannerProps) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className={`flex flex-col items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-xs text-rose-900 sm:flex-row sm:items-center ${className}`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
        <div className="min-w-0">
          <div className="font-bold text-rose-950">{title}</div>
          <p className="mt-0.5 break-words leading-relaxed text-rose-800">
            {getFriendlyErrorMessage(error)}
          </p>
        </div>
      </div>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="skd-tap inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100/70 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 shrink-0 ${retrying ? 'animate-spin' : ''}`} />
          {retrying ? 'Memuat...' : 'Coba Lagi'}
        </button>
      )}
    </div>
  );
}
