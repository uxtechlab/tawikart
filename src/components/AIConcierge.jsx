import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Sparkles,
  Send,
  ShoppingCart,
  Loader2,
  MessageSquareText,
  ExternalLink,
  Trash2,
  Package,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CONCIERGE_QUICK_PROMPTS } from '../data/constants';
import { recommendProducts } from '../services/geminiService';
import { formatINR, getLocalizedText } from '../utils/format';

export default function AIConcierge() {
  const {
    t,
    language,
    visibleProducts: products,
    orders,
    settings,
    apiStatus,
    isConciergeOpen,
    setIsConciergeOpen,
    setIsOrdersOpen,
    addToCart,
    setIsCartOpen,
  } = useStore();

  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem('tawikart_chat_v1');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const endRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem('tawikart_chat_v1', JSON.stringify(messages.slice(-20)));
    } catch { /* ignore */ }
  }, [messages]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (!isConciergeOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsConciergeOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isConciergeOpen, setIsConciergeOpen]);

  const sendQuery = async (queryText) => {
    const q = (queryText ?? input).trim();
    if (!q || loading) return;
    setInput('');

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);
    try {
      const result = await recommendProducts({
        query: q,
        catalog: products,
        orders,
        apiKey: settings.apiKey,
        model: settings.model,
        forceDemoMode: settings.forceDemoMode,
        lang: language,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: result.reply,
          recommendedIds: result.recommendedIds || [],
          reasons: result.reasons || [],
          orderMatched: result.orderMatched || null,
          source: result.source,
          fallbackReason: result.fallbackReason,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Floating Concierge Launcher (Desktop/Tablet) */}
      {!isConciergeOpen && (
        <button
          type="button"
          onClick={() => setIsConciergeOpen(true)}
          className="fixed bottom-5 right-5 z-30 hidden lg:inline-flex items-center gap-2 rounded-full bg-[#065F46] px-4 py-3 text-sm font-bold text-white shadow-[0_10px_28px_-6px_rgba(6,95,70,0.55)] ring-2 ring-white hover:bg-[#064E3B] hover:-translate-y-0.5 transition-all"
          aria-label={t.aiConcierge}
        >
          <Sparkles className="h-4.5 w-4.5 text-amber-300" />
          <span>{t.aiConcierge}</span>
        </button>
      )}

      {/* Drawer */}
      {isConciergeOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-tk-fade"
          onClick={() => setIsConciergeOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={t.conciergeTitle}
        >
          <div
            className="animate-tk-drawer flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-emerald-900/10 bg-[#065F46] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15 ring-1 ring-white/25">
                  <MessageSquareText className="h-5 w-5 text-amber-200" />
                </div>
                <div className="min-w-0">
                  <h2 className="truncate text-sm font-extrabold">{t.conciergeTitle}</h2>
                  <p className="truncate text-[11px] text-emerald-100/90">
                    {apiStatus.isLive ? t.liveGemini : t.demoMode} • {t.conciergeSubtitle}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMessages([])}
                    className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                    aria-label="Clear chat"
                    title="Clear chat"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsConciergeOpen(false)}
                  className="rounded-full p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
                  aria-label={t.close}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Greeting bubble */}
              <div className="rounded-2xl rounded-tl-md border border-stone-200 bg-white p-3.5 text-xs leading-relaxed text-stone-700 shadow-2xs">
                <p>{t.conciergeGreeting}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {CONCIERGE_QUICK_PROMPTS.map((chip) => (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => sendQuery(chip.label[language] || chip.label.en)}
                      className="rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-[#065F46] hover:bg-[#065F46] hover:text-white transition-colors"
                    >
                      {chip.label[language] || chip.label.en}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => sendQuery('Show TawiKart Originals')}
                    className="rounded-full border border-stone-300 bg-[#1C1917] px-2.5 py-1 text-[11px] font-bold text-amber-200 hover:bg-stone-800 transition-colors"
                  >
                    {t.houseBrandBadge}
                  </button>
                  <button
                    type="button"
                    onClick={() => sendQuery('Track order #TK-860114')}
                    className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-[#1D4ED8] hover:bg-[#1D4ED8] hover:text-white transition-colors"
                  >
                    Track #TK-860114
                  </button>
                </div>
              </div>

              {messages.map((msg) =>
                msg.role === 'user' ? (
                  <div key={msg.id} className="flex justify-end">
                    <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-[#C2410C] px-3.5 py-2.5 text-xs font-medium text-white shadow-sm">
                      {msg.text}
                    </div>
                  </div>
                ) : (
                  <div key={msg.id} className="space-y-2.5">
                    <div className="rounded-2xl rounded-tl-md border border-stone-200 bg-white p-3 text-xs leading-relaxed text-stone-800 shadow-2xs">
                      <div className="mb-1 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        <Sparkles className="h-3 w-3 text-[#C2410C]" />
                        {msg.source === 'live' ? t.liveGemini : t.demoMode}
                      </div>
                      <p>{msg.text.replace(/\*\*/g, '')}</p>
                      {msg.orderMatched && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsConciergeOpen(false);
                            setIsOrdersOpen(true);
                          }}
                          className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8] ring-1 ring-blue-200 hover:bg-[#1D4ED8] hover:text-white transition-colors"
                        >
                          <Package className="h-3 w-3" />
                          {t.orders} (#{msg.orderMatched})
                        </button>
                      )}
                    </div>

                    {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                      <div className="space-y-2 pl-1">
                        {msg.recommendedIds.map((pid) => {
                          const prod = products.find((p) => p.id === pid);
                          if (!prod) return null;
                          const reasonObj = (msg.reasons || []).find((r) => r.productId === pid);
                          return (
                            <div
                              key={pid}
                              className="flex gap-2.5 rounded-2xl border border-stone-200 bg-white p-2.5 shadow-xs"
                            >
                              <img
                                src={prod.image}
                                alt={getLocalizedText(prod.title, language)}
                                className="h-16 w-16 shrink-0 rounded-xl object-cover bg-stone-100"
                              />
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-[#1C1917] line-clamp-1">
                                  {getLocalizedText(prod.title, language)}
                                </div>
                                {reasonObj?.reason && (
                                  <p className="mt-0.5 text-[11px] text-stone-500 line-clamp-2">
                                    {reasonObj.reason}
                                  </p>
                                )}
                                <div className="mt-1.5 flex items-center justify-between gap-2">
                                  <span className="text-xs font-extrabold text-[#1C1917] tabular-nums">
                                    {formatINR(prod.priceINR)}
                                  </span>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setIsConciergeOpen(false);
                                        navigate(`/product/${prod.id}`);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2 py-1 text-[10.5px] font-semibold text-stone-700 hover:bg-stone-100"
                                    >
                                      <ExternalLink className="h-2.5 w-2.5" />
                                      {t.viewProduct}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        addToCart(prod.id, 1);
                                        setIsConciergeOpen(false);
                                        setIsCartOpen(true);
                                      }}
                                      className="inline-flex items-center gap-1 rounded-full bg-[#C2410C] px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-[#9A3412]"
                                    >
                                      <ShoppingCart className="h-2.5 w-2.5" />
                                      {t.addToCart}
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )
              )}

              {loading && (
                <div className="inline-flex items-center gap-2 rounded-2xl border border-stone-200 bg-white px-3.5 py-2.5 text-xs font-medium text-stone-600">
                  <Loader2 className="h-4 w-4 animate-spin text-[#065F46]" />
                  {t.thinking}
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendQuery();
              }}
              className="border-t border-stone-200 bg-white p-3"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={t.conciergePlaceholder}
                  className="flex-1 rounded-full border border-stone-300 bg-[#FAF9F6] px-4 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#065F46] focus:bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || loading}
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#065F46] text-white shadow-sm hover:bg-[#064E3B] disabled:opacity-40 transition-colors"
                  aria-label={t.send}
                >
                  <Send className="h-4 w-4" />
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
