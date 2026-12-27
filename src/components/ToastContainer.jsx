import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Info, AlertCircle, X, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 left-4 right-4 z-[90] flex flex-col gap-2 sm:bottom-5 sm:left-5 sm:right-auto sm:max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.variant === 'error';
        const isInfo = toast.variant === 'info';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-tk-slide-up flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 shadow-lg backdrop-blur-sm ${
              isError
                ? 'border-red-200 bg-red-50/95 text-red-900'
                : isInfo
                ? 'border-stone-200 bg-white/95 text-stone-800'
                : 'border-emerald-200 bg-emerald-950/95 text-white'
            }`}
          >
            <div className="mt-0.5 shrink-0">
              {isError ? (
                <AlertCircle className="h-4 w-4 text-red-600" />
              ) : isInfo ? (
                <Info className="h-4 w-4 text-[#C2410C]" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
              )}
            </div>
            <div className="min-w-0 flex-1 text-sm font-medium leading-snug">
              <p className="break-words">{toast.message}</p>
              {toast.actionLabel && toast.actionTo && (
                <Link
                  to={toast.actionTo}
                  onClick={() => dismissToast(toast.id)}
                  className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2 ${
                    isError || isInfo ? 'text-[#C2410C]' : 'text-amber-200 hover:text-amber-100'
                  }`}
                >
                  {toast.actionLabel}
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="shrink-0 rounded-md p-0.5 opacity-70 hover:opacity-100 transition-opacity"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
