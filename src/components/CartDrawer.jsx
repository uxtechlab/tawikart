import React, { useState, useMemo, useEffect } from 'react';
import {
  X,
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  MessageCircle,
  QrCode,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  CreditCard,
  ShieldCheck,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  getLocalizedText,
  buildOrderWhatsAppUrl,
  buildSellerGroupWhatsAppUrl,
  buildUpiUri,
  copyToClipboard,
  generateOrderId,
} from '../utils/format';
import { launchRazorpayCheckout, resolveRazorpayKeyId } from '../services/razorpayService';

export default function CartDrawer() {
  const {
    t,
    language,
    settings,
    currentUser,
    cartItems,
    cartCount,
    cartSubtotal,
    cartSavings,
    isCartOpen,
    setIsCartOpen,
    setIsOrdersOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    logOrder,
    addToast,
  } = useStore();

  const [activeTab, setActiveTab] = useState('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [orderRef, setOrderRef] = useState(() => generateOrderId());
  const [showSellerSplit, setShowSellerSplit] = useState(false);
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [rzpLoading, setRzpLoading] = useState(false);
  const [rzpError, setRzpError] = useState('');

  useEffect(() => {
    if (isCartOpen && currentUser) {
      if (!customerName && currentUser.name) setCustomerName(currentUser.name);
      if (!customerPhone && currentUser.phone) setCustomerPhone(currentUser.phone);
      if (!address && currentUser.address) setAddress(currentUser.address);
    }
  }, [isCartOpen, currentUser]);

  useEffect(() => {
    if (!isCartOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsCartOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [isCartOpen, setIsCartOpen]);

  const sellerGroups = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      const key = item.product.sellerSlug || item.product.sellerName;
      if (!map.has(key)) {
        map.set(key, {
          sellerName: item.product.sellerName,
          sellerPhone: item.product.whatsappNumber || settings.marketplaceWhatsApp,
          district: item.product.district,
          items: [],
        });
      }
      map.get(key).items.push(item);
    });
    return Array.from(map.values());
  }, [cartItems, settings.marketplaceWhatsApp]);

  if (!isCartOpen) return null;

  const rzpKey = resolveRazorpayKeyId(settings.razorpayKeyId);
  const isRzpTestKey = rzpKey.keyId.startsWith('rzp_test_');
  const maskedRzpKey = rzpKey.keyId
    ? `${rzpKey.keyId.slice(0, 12)}••••${rzpKey.keyId.slice(-3)}`
    : '';

  const upiUri = buildUpiUri({
    vpa: settings.upiVpa,
    payeeName: settings.upiPayeeName,
    amount: cartSubtotal,
    note: `TawiKart Order ${orderRef}`,
    txnRef: orderRef,
  });

  const buildOrderItemsSnapshot = () =>
    cartItems.map((i) => ({
      productId: i.product.id,
      title: getLocalizedText(i.product.title, 'en'),
      sellerName: i.product.sellerName,
      sellerSlug: i.product.sellerSlug,
      district: i.product.district,
      priceINR: i.product.priceINR,
      qty: i.qty,
      image: i.product.image,
    }));

  const handleWhatsAppCheckout = () => {
    if (cartItems.length === 0) return;
    const url = buildOrderWhatsAppUrl({
      items: cartItems,
      totalINR: cartSubtotal,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      orderId: orderRef,
      paymentMethod: 'WhatsApp Order',
      phone: settings.marketplaceWhatsApp,
    });
    logOrder({
      orderId: orderRef,
      paymentMethod: 'whatsapp',
      status: 'sent',
      customerName: customerName.trim() || 'Guest Customer',
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      totalINR: cartSubtotal,
      items: buildOrderItemsSnapshot(),
    });
    window.open(url, '_blank', 'noopener,noreferrer');
    addToast(`Order #${orderRef} prepared in WhatsApp & saved to Orders.`, { variant: 'success' });
    setOrderRef(generateOrderId());
  };

  const handleCopyUpi = async () => {
    const ok = await copyToClipboard(settings.upiVpa);
    if (ok) {
      setCopiedUpi(true);
      addToast(`${t.upiIdLabel}: ${settings.upiVpa} copied!`, { variant: 'info' });
      setTimeout(() => setCopiedUpi(false), 1800);
    }
  };

  const handleConfirmUpiOrder = () => {
    if (cartItems.length === 0) return;
    logOrder({
      orderId: orderRef,
      paymentMethod: 'upi',
      status: 'upi_logged',
      customerName: customerName.trim() || 'Guest Customer',
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      totalINR: cartSubtotal,
      items: buildOrderItemsSnapshot(),
    });
    addToast(`UPI Order #${orderRef} saved to Order History!`, { variant: 'success' });
    clearCart();
    setOrderRef(generateOrderId());
    setActiveTab('cart');
    setIsCartOpen(false);
  };

  const finalizeRazorpayOrder = ({ paymentId, orderId: rzpOrderId, verified, mode }) => {
    logOrder({
      orderId: orderRef,
      paymentMethod: 'razorpay',
      status: 'paid',
      razorpayPaymentId: paymentId,
      razorpayOrderId: rzpOrderId || null,
      verified: Boolean(verified),
      paymentMode: mode || 'client_test',
      customerName: customerName.trim() || 'Guest Customer',
      customerPhone: customerPhone.trim(),
      address: address.trim(),
      totalINR: cartSubtotal,
      items: buildOrderItemsSnapshot(),
    });
    addToast(
      `Payment successful! #${orderRef} (${paymentId}) saved to Orders.`,
      { variant: 'success', duration: 5000 }
    );
    clearCart();
    setOrderRef(generateOrderId());
    setRzpError('');
    setActiveTab('cart');
    setIsCartOpen(false);
    setIsOrdersOpen(true);
  };

  const handleRazorpayPay = async () => {
    if (cartItems.length === 0 || rzpLoading) return;
    setRzpError('');
    setRzpLoading(true);
    try {
      await launchRazorpayCheckout({
        keyIdOverride: settings.razorpayKeyId,
        amountINR: cartSubtotal,
        orderRef,
        itemCount: cartCount,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        address: address.trim(),
        onSuccess: (resp) => {
          setRzpLoading(false);
          finalizeRazorpayOrder(resp);
        },
        onDismiss: () => {
          setRzpLoading(false);
          addToast('Razorpay checkout closed — your cart is still saved.', { variant: 'info' });
        },
        onError: (err) => {
          setRzpLoading(false);
          const msg = err?.message || 'Razorpay Checkout could not open.';
          setRzpError(msg);
          addToast(msg, { variant: 'error' });
        },
      });
    } catch (err) {
      setRzpLoading(false);
      setRzpError(err?.message || 'Unexpected Razorpay error.');
    }
  };

  const handleSimulateRazorpayDemo = () => {
    if (cartItems.length === 0) return;
    const fakePayId = `pay_demo_${Math.random().toString(36).slice(2, 12)}`;
    finalizeRazorpayOrder({
      paymentId: fakePayId,
      orderId: null,
      verified: false,
      mode: 'demo_simulated',
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-tk-fade"
      onClick={() => setIsCartOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.yourCart}
    >
      <div
        className="animate-tk-drawer flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#C2410C]" />
            <h2 className="text-base font-extrabold text-[#1C1917]">
              {t.yourCart}
              <span className="ml-1.5 text-sm font-semibold text-stone-500 tabular-nums">
                ({cartCount})
              </span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-800"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 3-Tab Checkout Switcher */}
        <div className="grid grid-cols-3 border-b border-stone-200 bg-white p-1.5 gap-1">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11.5px] font-bold transition-colors ${
              activeTab === 'cart'
                ? 'bg-[#1C1917] text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.cart}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('razorpay')}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11.5px] font-bold transition-colors ${
              activeTab === 'razorpay'
                ? 'bg-[#1D4ED8] text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <CreditCard className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.tabRazorpay}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('upi')}
            className={`inline-flex items-center justify-center gap-1 rounded-xl py-2 text-[11.5px] font-bold transition-colors ${
              activeTab === 'upi'
                ? 'bg-[#065F46] text-white'
                : 'text-stone-600 hover:bg-stone-100'
            }`}
          >
            <QrCode className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{t.tabUpiQr}</span>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {cartItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-[#C2410C]">
                <ShoppingBag className="h-8 w-8" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1C1917]">{t.emptyCartTitle}</h3>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-stone-500">
                {activeTab === 'upi' ? t.upiEmptyNote : t.emptyCartSub}
              </p>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="mt-5 rounded-full bg-[#C2410C] px-5 py-2 text-xs font-bold text-white hover:bg-[#9A3412]"
              >
                {t.startShopping}
              </button>
            </div>
          ) : activeTab === 'cart' ? (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {cartItems.map(({ product, qty }) => (
                  <div
                    key={product.id}
                    className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-2.5"
                  >
                    <img
                      src={product.image}
                      alt={getLocalizedText(product.title, language)}
                      className="h-18 w-18 shrink-0 rounded-xl object-cover bg-stone-100"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-xs font-bold leading-snug text-[#1C1917] line-clamp-2">
                          {getLocalizedText(product.title, language)}
                        </h3>
                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          className="shrink-0 rounded-md p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                          aria-label={t.remove}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-[11px] text-stone-500 truncate">
                        {product.sellerName} • {product.district}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-stone-200 bg-[#FAF9F6]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, qty - 1)}
                            className="p-1 text-stone-600 hover:text-[#1C1917]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-bold tabular-nums">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, qty + 1)}
                            className="p-1 text-stone-600 hover:text-[#1C1917]"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                          {formatINR(product.priceINR * qty)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery details form */}
              <div className="space-y-2.5 rounded-2xl border border-stone-200 bg-white p-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-stone-600">
                    {t.deliveryAddress}
                  </h3>
                  <span className="text-[11px] font-semibold text-stone-400 tabular-nums">
                    {t.orderRef}: #{orderRef}
                  </span>
                </div>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.customerNamePlaceholder}
                  aria-label={t.customerName}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={t.customerPhonePlaceholder}
                  aria-label={t.customerPhone}
                  className="w-full rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.deliveryAddressPlaceholder}
                  aria-label={t.deliveryAddress}
                  className="w-full resize-none rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2 text-xs text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:bg-white focus:outline-none"
                />
              </div>

              {sellerGroups.length > 1 && (
                <div className="rounded-2xl border border-stone-200 bg-white overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setShowSellerSplit((s) => !s)}
                    className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-bold text-[#065F46] hover:bg-emerald-50/60"
                  >
                    <span>
                      {t.orderPerSeller} ({sellerGroups.length})
                    </span>
                    {showSellerSplit ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </button>
                  {showSellerSplit && (
                    <div className="divide-y divide-stone-100 border-t border-stone-100 px-3.5">
                      {sellerGroups.map((group) => {
                        const groupTotal = group.items.reduce(
                          (s, i) => s + i.qty * i.product.priceINR,
                          0
                        );
                        const groupUrl = buildSellerGroupWhatsAppUrl({
                          sellerName: group.sellerName,
                          sellerPhone: group.sellerPhone,
                          items: group.items,
                          customerName: customerName.trim(),
                          customerPhone: customerPhone.trim(),
                          address: address.trim(),
                          orderId: orderRef,
                        });
                        return (
                          <div
                            key={group.sellerName}
                            className="flex items-center justify-between gap-2 py-2.5"
                          >
                            <div className="min-w-0">
                              <div className="truncate text-xs font-bold text-[#1C1917]">
                                {group.sellerName}
                              </div>
                              <div className="text-[11px] text-stone-500 tabular-nums">
                                {group.items.length} item(s) • {formatINR(groupTotal)}
                              </div>
                            </div>
                            <a
                              href={groupUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                            >
                              <MessageCircle className="h-3 w-3" />
                              WhatsApp
                            </a>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={clearCart}
                className="text-xs font-semibold text-stone-400 hover:text-red-600 transition-colors"
              >
                {t.clearCart}
              </button>
            </div>
          ) : activeTab === 'razorpay' ? (
            /* Razorpay Checkout Tab */
            <div className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-[#1D4ED8]">
                    <CreditCard className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1C1917]">Razorpay Checkout</h3>
                    <p className="text-[11px] text-stone-500 tabular-nums">
                      {t.orderRef}: #{orderRef}
                    </p>
                  </div>
                </div>
                {rzpKey.keyId && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                      isRzpTestKey
                        ? 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                        : 'bg-emerald-50 text-[#065F46] ring-1 ring-emerald-200'
                    }`}
                  >
                    {isRzpTestKey ? t.razorpayTestMode : 'Live'}
                  </span>
                )}
              </div>

              <div className="rounded-2xl border border-stone-100 bg-[#FAF9F6] p-4 text-center">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  {t.totalPayable}
                </div>
                <div className="mt-1 text-3xl font-extrabold text-[#1C1917] tabular-nums">
                  {formatINR(cartSubtotal)}
                </div>
                <p className="mt-1 text-xs text-stone-500">{t.razorpayHint}</p>
              </div>

              <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold text-stone-600">
                {['UPI', 'Cards', 'Netbanking', 'Wallets'].map((m) => (
                  <span
                    key={m}
                    className="rounded-full border border-stone-200 bg-white px-2.5 py-1"
                  >
                    {m}
                  </span>
                ))}
              </div>

              {rzpKey.keyId ? (
                <div className="rounded-xl border border-blue-100 bg-blue-50/70 px-3 py-2 text-[11px] text-blue-900">
                  <div className="flex items-center gap-1.5 font-bold">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#1D4ED8]" />
                    <span>Key ID: {maskedRzpKey}</span>
                  </div>
                  {isRzpTestKey && <p className="mt-1 text-blue-800/90">{t.razorpayTestTip}</p>}
                </div>
              ) : (
                <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] font-medium text-amber-900">
                  {t.razorpayKeyMissing}
                </div>
              )}

              {rzpError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-800">
                  {rzpError}
                </div>
              )}

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  disabled={rzpLoading || !rzpKey.keyId}
                  onClick={handleRazorpayPay}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-[#1E40AF] disabled:opacity-45 transition-colors"
                >
                  {rzpLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {t.razorpayOpening}
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4" />
                      {t.payWithRazorpay} • {formatINR(cartSubtotal)}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSimulateRazorpayDemo}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F6] px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#C2410C]" />
                  {t.razorpaySimulateDemo}
                </button>
              </div>
            </div>
          ) : (
            /* UPI QR Tab */
            <div className="flex flex-col items-center rounded-2xl border border-stone-200 bg-white p-5 text-center shadow-xs">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#065F46]">
                <QrCode className="h-3.5 w-3.5" />
                {t.scanToPay}
              </div>

              <div className="mt-4 rounded-2xl border-2 border-stone-100 bg-white p-4 shadow-sm">
                <QRCodeSVG
                  value={upiUri}
                  size={196}
                  level="M"
                  fgColor="#1C1917"
                  bgColor="#FFFFFF"
                />
              </div>

              <div className="mt-4 text-xs font-semibold uppercase tracking-wider text-stone-500">
                {t.totalPayable}
              </div>
              <div className="text-3xl font-extrabold text-[#1C1917] tabular-nums">
                {formatINR(cartSubtotal)}
              </div>
              <div className="mt-0.5 text-[11px] text-stone-400 tabular-nums">
                {t.orderRef}: #{orderRef} • {settings.upiPayeeName}
              </div>

              <div className="mt-4 flex w-full items-center justify-between rounded-xl border border-stone-200 bg-[#FAF9F6] px-3 py-2">
                <div className="text-left">
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                    {t.upiIdLabel}
                  </div>
                  <div className="text-xs font-bold text-[#1C1917]">{settings.upiVpa}</div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUpi}
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-[#065F46] ring-1 ring-stone-200 hover:bg-emerald-50"
                >
                  {copiedUpi ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {t.copyUpi}
                </button>
              </div>

              <div className="mt-4 flex w-full flex-col gap-2">
                <a
                  href={upiUri}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#065F46] bg-emerald-50 px-4 py-2.5 text-xs font-bold text-[#065F46] hover:bg-emerald-100 transition-colors"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  {t.openUpiApp}
                </a>
                <button
                  type="button"
                  onClick={handleConfirmUpiOrder}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#065F46] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#064E3B] transition-colors"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {t.confirmUpiPaid}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer Summary */}
        {cartItems.length > 0 && activeTab === 'cart' && (
          <div className="border-t border-stone-200 bg-white p-4 shadow-[0_-6px_16px_rgba(28,25,23,0.05)] space-y-2.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-stone-600">{t.subtotal}</span>
              <span className="text-lg font-extrabold text-[#1C1917] tabular-nums">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            {cartSavings > 0 && (
              <div className="flex items-center justify-between text-xs font-semibold text-[#065F46]">
                <span>{t.savings}</span>
                <span className="tabular-nums">{formatINR(cartSavings)}</span>
              </div>
            )}
            <p className="text-[11px] text-stone-400">{t.deliveryFree}</p>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                disabled={rzpLoading}
                onClick={() => (rzpKey.keyId ? handleRazorpayPay() : setActiveTab('razorpay'))}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1D4ED8] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#1E40AF] disabled:opacity-50 transition-colors"
              >
                {rzpLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.razorpayOpening}
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    {t.payWithRazorpay} • {formatINR(cartSubtotal)}
                  </>
                )}
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleWhatsAppCheckout}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#065F46] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#064E3B] transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('upi')}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#C2410C] px-3 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#9A3412] transition-colors"
                >
                  <QrCode className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{t.tabUpiQr}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
