import React from 'react';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useBaghito } from '../lib/store';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useBaghito();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-fade-in-up flex items-center gap-3 rounded-xl bg-[#081C15] px-4 py-3 text-sm text-white shadow-lg"
        >
          {t.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#74C69D]" />}
          {t.type === 'error' && <XCircle className="h-4 w-4 shrink-0 text-[#FCA5A5]" />}
          {t.type === 'info' && <Info className="h-4 w-4 shrink-0 text-[#D4A574]" />}
          <span className="flex-1 leading-6">{t.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            className="text-white/70 hover:text-white"
            aria-label="بستن"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
