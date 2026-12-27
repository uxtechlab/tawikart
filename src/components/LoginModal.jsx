import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import LoginPanel from './LoginPanel';

export default function LoginModal() {
  const { t, isLoginOpen, setIsLoginOpen, loginNextPath } = useStore();

  useEffect(() => {
    if (!isLoginOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsLoginOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isLoginOpen, setIsLoginOpen]);

  if (!isLoginOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs animate-tk-fade"
      onClick={() => setIsLoginOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.signIn}
    >
      <div
        className="animate-tk-scale relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-[#FAF9F6] p-5 shadow-2xl sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-[#1C1917]">{t.loginTitle}</h2>
            <p className="mt-0.5 text-xs text-stone-600">{t.loginSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setIsLoginOpen(false)}
            className="rounded-full bg-white p-1.5 text-stone-500 ring-1 ring-stone-200 hover:bg-stone-100"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <LoginPanel embedded nextPath={loginNextPath} onSuccess={() => setIsLoginOpen(false)} />
      </div>
    </div>
  );
}
