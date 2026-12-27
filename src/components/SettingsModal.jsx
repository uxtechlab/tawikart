import React, { useState, useEffect } from 'react';
import { X, Settings, Eye, EyeOff, KeyRound, RotateCcw, Sparkles, CheckCircle2, CreditCard } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GEMINI_MODELS } from '../data/constants';

export default function SettingsModal() {
  const {
    t,
    settings,
    setSettings,
    apiStatus,
    isSettingsOpen,
    setIsSettingsOpen,
    resetDemoData,
    addToast,
  } = useStore();

  const [draft, setDraft] = useState(settings);
  const [showKey, setShowKey] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (isSettingsOpen) {
      setDraft(settings);
      setConfirmReset(false);
    }
  }, [isSettingsOpen, settings]);

  useEffect(() => {
    if (!isSettingsOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsSettingsOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isSettingsOpen, setIsSettingsOpen]);

  if (!isSettingsOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setSettings({
      ...draft,
      apiKey: (draft.apiKey || '').trim(),
      marketplaceWhatsApp: (draft.marketplaceWhatsApp || '919999999999').trim(),
      upiVpa: (draft.upiVpa || 'tawikart@upi').trim(),
      upiPayeeName: (draft.upiPayeeName || 'TawiKart J&K Marketplace').trim(),
      razorpayKeyId: (draft.razorpayKeyId || '').trim(),
    });
    addToast('Settings saved!', { variant: 'success' });
    setIsSettingsOpen(false);
  };

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 4000);
      return;
    }
    resetDemoData();
    setConfirmReset(false);
    setIsSettingsOpen(false);
  };

  const envHasKey = Boolean((import.meta.env.VITE_GEMINI_API_KEY || '').trim());
  const envHasRzpKey = Boolean((import.meta.env.VITE_RAZORPAY_KEY_ID || '').trim());

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs animate-tk-fade"
      onClick={() => setIsSettingsOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
    >
      <div
        className="animate-tk-scale w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#C2410C]">
              <Settings className="h-5 w-5" />
            </div>
            <h2 className="text-base font-extrabold text-[#1C1917]">{t.settingsTitle}</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsSettingsOpen(false)}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-4 p-6">
          {/* Status Banner */}
          <div
            className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-xs font-semibold ${
              apiStatus.isLive
                ? 'border-emerald-200 bg-emerald-50 text-[#065F46]'
                : 'border-amber-200 bg-amber-50 text-amber-900'
            }`}
          >
            {apiStatus.isLive ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <Sparkles className="h-4 w-4 shrink-0" />
            )}
            <span>
              {apiStatus.isLive
                ? `${t.liveGemini} • ${apiStatus.model}`
                : apiStatus.hasKey
                ? `${t.demoMode} (forced)`
                : t.apiKeyMissing}
            </span>
          </div>

          {/* API Key */}
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700">
              <KeyRound className="h-3.5 w-3.5 text-[#C2410C]" />
              {t.apiKeyLabel}
            </label>
            <div className="relative mt-1.5">
              <input
                type={showKey ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(e) => setDraft({ ...draft, apiKey: e.target.value })}
                placeholder={t.apiKeyPlaceholder}
                className="w-full rounded-xl border border-stone-300 bg-[#FAF9F6] py-2 pl-3.5 pr-10 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                aria-label="Toggle API key visibility"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {envHasKey && !draft.apiKey && (
              <p className="mt-1 text-[11px] font-medium text-[#065F46]">{t.apiKeyEnvActive}</p>
            )}
          </div>

          {/* Model selector */}
          <div>
            <label className="block text-xs font-bold text-stone-700">{t.modelLabel}</label>
            <select
              value={draft.model}
              onChange={(e) => setDraft({ ...draft, model: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-medium text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            >
              {GEMINI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-stone-500">
              {GEMINI_MODELS.find((m) => m.id === draft.model)?.note}
            </p>
          </div>

          {/* Force Demo Toggle */}
          <label className="flex cursor-pointer items-start justify-between gap-3 rounded-2xl border border-stone-200 bg-[#FAF9F6] p-3.5">
            <div>
              <div className="text-xs font-bold text-[#1C1917]">{t.forceDemoLabel}</div>
              <p className="mt-0.5 text-[11px] text-stone-500">{t.forceDemoDesc}</p>
            </div>
            <input
              type="checkbox"
              checked={Boolean(draft.forceDemoMode)}
              onChange={(e) => setDraft({ ...draft, forceDemoMode: e.target.checked })}
              className="mt-0.5 h-4.5 w-4.5 accent-[#C2410C]"
            />
          </label>

          {/* WhatsApp & UPI Config */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700">
                {t.marketplaceWALabel}
              </label>
              <input
                type="text"
                value={draft.marketplaceWhatsApp}
                onChange={(e) => setDraft({ ...draft, marketplaceWhatsApp: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700">{t.upiVpaLabel}</label>
              <input
                type="text"
                value={draft.upiVpa}
                onChange={(e) => setDraft({ ...draft, upiVpa: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700">{t.upiPayeeLabel}</label>
            <input
              type="text"
              value={draft.upiPayeeName}
              onChange={(e) => setDraft({ ...draft, upiPayeeName: e.target.value })}
              className="mt-1.5 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50/50 p-3.5 space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#1E3A8A]">
              <CreditCard className="h-3.5 w-3.5" />
              {t.razorpayKeyLabel}
            </label>
            <input
              type="text"
              value={draft.razorpayKeyId || ''}
              onChange={(e) => setDraft({ ...draft, razorpayKeyId: e.target.value })}
              placeholder="rzp_test_..."
              className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-mono text-[#1C1917] focus:border-[#1D4ED8] focus:outline-none"
            />
            {envHasRzpKey && !draft.razorpayKeyId && (
              <p className="text-[11px] font-medium text-[#065F46]">{t.razorpayKeyEnvActive}</p>
            )}
            <p className="text-[10.5px] leading-snug text-stone-600">{t.razorpaySecurityNote}</p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={handleReset}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition-colors ${
                confirmReset
                  ? 'bg-red-600 text-white'
                  : 'text-red-600 hover:bg-red-50'
              }`}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {confirmReset ? t.resetConfirmText : t.resetDemoData}
            </button>

            <button
              type="submit"
              className="rounded-full bg-[#C2410C] px-5 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#9A3412] transition-colors"
            >
              {t.saveSettings}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
