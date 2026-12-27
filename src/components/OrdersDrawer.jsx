import React, { useEffect } from 'react';
import { X, Package, MessageCircle, QrCode, CheckCircle2, CreditCard, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, sanitizePhone } from '../utils/format';

export default function OrdersDrawer() {
  const { t, orders, settings, isOrdersOpen, setIsOrdersOpen } = useStore();

  useEffect(() => {
    if (!isOrdersOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsOrdersOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOrdersOpen, setIsOrdersOpen]);

  if (!isOrdersOpen) return null;

  const buildOrderShareUrl = (order) => {
    const lines = order.items.map(
      (i, idx) => `${idx + 1}. ${i.title} — ${i.qty} × ${formatINR(i.priceINR)}`
    );
    const msg = [
      `Namaste TawiKart! Regarding order *#${order.orderId}*:`,
      ...lines,
      `Total: *${formatINR(order.totalINR)}*`,
      order.customerName ? `Name: ${order.customerName}` : null,
      order.address ? `Address: ${order.address}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${sanitizePhone(settings.marketplaceWhatsApp)}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-tk-fade"
      onClick={() => setIsOrdersOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.orderHistory}
    >
      <div
        className="animate-tk-drawer flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Package className="h-5 w-5 text-[#065F46]" />
            <h2 className="text-base font-extrabold text-[#1C1917]">
              {t.orderHistory} ({orders.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsOrdersOpen(false)}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {orders.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-[#065F46]">
                <Package className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#1C1917]">{t.emptyOrdersTitle}</h3>
              <p className="mt-1 max-w-xs text-xs text-stone-500">{t.emptyOrdersSub}</p>
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={`${order.orderId}-${order.createdAt}`}
                className="rounded-2xl border border-stone-200 bg-white p-3.5 shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-extrabold text-[#1C1917] tabular-nums">
                      #{order.orderId}
                    </span>
                    <div className="text-[10.5px] text-stone-400">
                      {new Date(order.createdAt).toLocaleString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      order.paymentMethod === 'razorpay'
                        ? 'bg-blue-50 text-[#1D4ED8]'
                        : order.paymentMethod === 'upi'
                        ? 'bg-emerald-50 text-[#065F46]'
                        : 'bg-orange-50 text-[#C2410C]'
                    }`}
                  >
                    {order.paymentMethod === 'razorpay' ? (
                      <>
                        <CreditCard className="h-3 w-3" />
                        {t.statusRazorpayPaid}
                      </>
                    ) : order.paymentMethod === 'upi' ? (
                      <>
                        <QrCode className="h-3 w-3" />
                        {t.statusUpiClaimed}
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3 w-3" />
                        {t.statusLogged}
                      </>
                    )}
                  </span>
                </div>

                {order.razorpayPaymentId && (
                  <div className="mt-2 flex flex-wrap items-center gap-2 rounded-xl bg-blue-50/70 px-2.5 py-1.5 text-[10.5px] text-blue-900">
                    <span className="font-mono font-semibold truncate">
                      {t.paymentIdLabel}: {order.razorpayPaymentId}
                    </span>
                    <span className="ml-auto inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#1D4ED8] ring-1 ring-blue-200">
                      <ShieldCheck className="h-2.5 w-2.5" />
                      {order.verified ? t.verifiedBadge : t.testOrderBadge}
                    </span>
                  </div>
                )}

                <ul className="mt-2.5 space-y-1 border-y border-stone-100 py-2 text-xs text-stone-700">
                  {order.items.map((item, idx) => (
                    <li key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                      <span className="truncate">
                        {item.qty}× {item.title}
                      </span>
                      <span className="shrink-0 font-semibold tabular-nums">
                        {formatINR(item.priceINR * item.qty)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                    {formatINR(order.totalINR)}
                  </span>
                  <a
                    href={buildOrderShareUrl(order)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-3 w-3" />
                    {t.reorderWhatsApp}
                  </a>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
