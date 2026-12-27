import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  Package,
  Heart,
  MapPin,
  ShoppingCart,
  MessageCircle,
  CreditCard,
  QrCode,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getLocalizedText, sanitizePhone } from '../utils/format';

export default function CustomerPortal() {
  const {
    t,
    language,
    currentUser,
    orders,
    wishlistProducts,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
    updateCurrentUserProfile,
    settings,
  } = useStore();

  const [tab, setTab] = useState('orders');
  const [form, setForm] = useState({
    name: currentUser?.name || '',
    phone: currentUser?.phone || '',
    address: currentUser?.address || '',
  });

  const myOrders = useMemo(() => {
    const email = (currentUser?.email || '').toLowerCase();
    return orders.filter((o) => (o.customerEmail || '').toLowerCase() === email);
  }, [orders, currentUser]);

  const totalSpent = useMemo(
    () => myOrders.reduce((sum, o) => sum + Number(o.totalINR || 0), 0),
    [myOrders]
  );

  const statusPill = (status) => {
    const map = {
      new: { label: t.statusNew, cls: 'bg-amber-50 text-amber-900 ring-amber-200' },
      packed: { label: t.statusPacked, cls: 'bg-blue-50 text-[#1D4ED8] ring-blue-200' },
      shipped: { label: t.statusShipped, cls: 'bg-indigo-50 text-indigo-800 ring-indigo-200' },
      delivered: { label: t.statusDelivered, cls: 'bg-emerald-50 text-[#065F46] ring-emerald-200' },
      paid: { label: t.statusRazorpayPaid, cls: 'bg-blue-50 text-[#1D4ED8] ring-blue-200' },
      sent: { label: t.statusLogged, cls: 'bg-orange-50 text-[#C2410C] ring-orange-200' },
      upi_logged: { label: t.statusUpiClaimed, cls: 'bg-emerald-50 text-[#065F46] ring-emerald-200' },
    };
    const item = map[status] || map.new;
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ring-1 ${item.cls}`}>
        {item.label}
      </span>
    );
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header Banner */}
      <section className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-50 text-[#C2410C]">
            <User className="h-7 w-7" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-orange-50 px-2.5 py-0.5 text-[10.5px] font-bold text-[#C2410C]">
              {t.roleCustomer}
            </span>
            <h1 className="mt-1 text-xl font-extrabold text-[#1C1917] sm:text-2xl">
              {currentUser?.name}
            </h1>
            <p className="text-xs text-stone-500">{currentUser?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-center">
            <div className="text-lg font-extrabold text-[#1C1917] tabular-nums">{myOrders.length}</div>
            <div className="text-[11px] font-semibold text-stone-500">{t.orders}</div>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-center">
            <div className="text-lg font-extrabold text-rose-600 tabular-nums">{wishlistProducts.length}</div>
            <div className="text-[11px] font-semibold text-stone-500">{t.wishlist}</div>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-[#FAF9F6] px-3.5 py-2.5 text-center">
            <div className="text-lg font-extrabold text-[#065F46] tabular-nums">{formatINR(totalSpent)}</div>
            <div className="text-[11px] font-semibold text-stone-500">{t.totalSpent}</div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders', label: t.orders, icon: Package },
          { id: 'wishlist', label: t.savedItems, icon: Heart },
          { id: 'profile', label: t.tabProfile, icon: MapPin },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                active
                  ? 'bg-[#1C1917] text-white shadow-sm'
                  : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === 'orders' ? (
        <section className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-14 text-center">
              <Package className="mx-auto h-10 w-10 text-stone-300" />
              <h2 className="mt-3 text-sm font-bold text-[#1C1917]">{t.emptyOrdersTitle}</h2>
              <p className="mt-1 text-xs text-stone-500">{t.emptyOrdersSub}</p>
              <Link
                to="/"
                className="mt-4 inline-block rounded-full bg-[#C2410C] px-5 py-2 text-xs font-bold text-white"
              >
                {t.startShopping}
              </Link>
            </div>
          ) : (
            myOrders.map((order) => {
              const waUrl = `https://wa.me/${sanitizePhone(settings.marketplaceWhatsApp)}?text=${encodeURIComponent(
                `Namaste TawiKart! Tracking order #${order.orderId} (${formatINR(order.totalINR)}).`
              )}`;
              return (
                <div
                  key={`${order.orderId}-${order.createdAt}`}
                  className="rounded-3xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                        #{order.orderId}
                      </span>
                      <span className="ml-2 text-xs text-stone-400">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-[10.5px] font-bold text-stone-700">
                        {order.paymentMethod === 'razorpay' ? (
                          <CreditCard className="h-3 w-3 text-[#1D4ED8]" />
                        ) : order.paymentMethod === 'upi' ? (
                          <QrCode className="h-3 w-3 text-[#065F46]" />
                        ) : (
                          <CheckCircle2 className="h-3 w-3 text-[#C2410C]" />
                        )}
                        {order.paymentMethod.toUpperCase()}
                      </span>
                      {statusPill(order.status)}
                    </div>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${item.productId}-${idx}`}
                        className="flex items-center gap-3 rounded-2xl bg-[#FAF9F6] p-2.5"
                      >
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-12 w-12 shrink-0 rounded-xl object-cover bg-stone-200"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-bold text-[#1C1917]">{item.title}</div>
                          <div className="text-[11px] text-stone-500">
                            {item.qty} × {formatINR(item.priceINR)} • {item.sellerName}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                    <span className="text-base font-extrabold text-[#1C1917] tabular-nums">
                      {formatINR(order.totalINR)}
                    </span>
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      WhatsApp Support
                    </a>
                  </div>
                </div>
              );
            })
          )}
        </section>
      ) : tab === 'wishlist' ? (
        <section>
          {wishlistProducts.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-14 text-center">
              <Heart className="mx-auto h-10 w-10 text-stone-300" />
              <h2 className="mt-3 text-sm font-bold text-[#1C1917]">{t.emptyWishlistTitle}</h2>
              <p className="mt-1 text-xs text-stone-500">{t.emptyWishlistSub}</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wishlistProducts.map((product) => (
                <div
                  key={product.id}
                  className="flex gap-3 rounded-2xl border border-stone-200 bg-white p-3"
                >
                  <img
                    src={product.image}
                    alt={getLocalizedText(product.title, language)}
                    className="h-20 w-20 shrink-0 rounded-xl object-cover bg-stone-100"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${product.id}`}
                      className="text-xs font-bold text-[#1C1917] line-clamp-2 hover:text-[#C2410C]"
                    >
                      {getLocalizedText(product.title, language)}
                    </Link>
                    <div className="mt-1 text-sm font-extrabold tabular-nums">
                      {formatINR(product.priceINR)}
                    </div>
                    <div className="mt-2 flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          addToCart(product.id, 1);
                          toggleWishlist(product.id);
                          setIsCartOpen(true);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-[#C2410C] px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <ShoppingCart className="h-3 w-3" />
                        {t.moveToCart}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="rounded-full p-1 text-stone-400 hover:bg-red-50 hover:text-red-600"
                        aria-label={t.remove}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateCurrentUserProfile(form);
          }}
          className="max-w-xl space-y-4 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs"
        >
          <div>
            <label className="text-xs font-bold text-stone-700">{t.fullNameLabel}</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700">{t.customerPhone}</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-stone-700">{t.deliveryAddress}</label>
            <textarea
              rows={3}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="mt-1 w-full resize-none rounded-xl border border-stone-300 bg-[#FAF9F6] px-3.5 py-2 text-sm text-[#1C1917] focus:border-[#C2410C] focus:bg-white focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-[#C2410C] px-6 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#9A3412]"
          >
            {t.saveProfile}
          </button>
        </form>
      )}
    </main>
  );
}
