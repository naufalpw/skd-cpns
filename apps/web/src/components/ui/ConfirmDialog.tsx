import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { AnimatedModal } from './MotionPrimitives';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'primary';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  variant = 'danger',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, loading, onCancel]);

  const isDanger = variant === 'danger';

  return (
    <AnimatedModal
      open={open}
      onClose={() => {
        if (!loading) onCancel();
      }}
      zIndexClass="z-[70]"
      role="alertdialog"
      ariaLabelledBy="confirm-dialog-title"
      ariaDescribedBy="confirm-dialog-desc"
      panelClassName="w-full max-w-sm rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
            isDanger ? 'bg-rose-50 text-rose-600' : 'bg-indigo-50 text-indigo-700'
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 id="confirm-dialog-title" className="text-sm font-extrabold text-slate-900 sm:text-base">
              {title}
            </h2>
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              className="skd-tap shrink-0 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50"
              aria-label="Tutup dialog"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <p
            id="confirm-dialog-desc"
            className="mt-1.5 break-words text-xs leading-relaxed text-slate-600"
          >
            {description}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:justify-end">
        <button
          type="button"
          disabled={loading}
          onClick={onCancel}
          className="skd-tap w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:w-auto"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className={`skd-tap w-full rounded-xl px-4 py-2 text-xs font-bold text-white disabled:opacity-60 sm:w-auto ${
            isDanger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-indigo-700 hover:bg-indigo-800'
          }`}
        >
          {loading ? 'Memproses...' : confirmLabel}
        </button>
      </div>
    </AnimatedModal>
  );
}
