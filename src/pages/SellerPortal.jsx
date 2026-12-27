import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Store,
  Sparkles,
  Package,
  ShoppingBag,
  BarChart3,
  ExternalLink,
  ShieldCheck,
  Clock,
  EyeOff,
  Trash2,
  MessageCircle,
  Minus,
  Plus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { SELLER_DISTRICTS } from '../data/constants';
import { formatINR, getLocalizedText, slugify, sanitizePhone } from '../utils/format';
import SellerStudio from './SellerStudio';

export default function SellerPortal({ initialTab = 'studio' }) {
  const {
    t,
    language,
    currentUser,
    products,
    orders,
    sellerProfile,
    setSellerProfile,
    updateCurrentUserProfile,
    updateProductStock,
    deleteProduct,
    updateOrderStatus,
    addToast,
  } = useStore();

  const [tab, setTab] = useState(initialTab);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const activeShopName = currentUser?.shopName || sellerProfile.shopName || 'Ramnagar Kaladi House';
  const activeShopSlug = slugify(activeShopName);

  const myListings = useMemo(
    () => products.filter((p) => p.sellerSlug === activeShopSlug || p.isSellerCreated),
    [products, activeShopSlug]
  );

  const myOrders = useMemo(() => {
    return orders.filter((order) =>
      order.items.some(
        (item) =>
          slugify(item.sellerName || '') === activeShopSlug ||
          item.sellerSlug === activeShopSlug ||
          myListings.some((l) => l.id === item.productId)
      )
    );
  }, [orders, activeShopSlug, myListings]);

  const shopRevenue = useMemo(() => {
    let total = 0;
    myOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (
          slugify(item.sellerName || '') === activeShopSlug ||
          item.sellerSlug === activeShopSlug ||
          myListings.some((l) => l.id === item.productId)
        ) {
          total += Number(item.priceINR) * Number(item.qty);
        }
      });
    });
    return total;
  }, [myOrders, activeShopSlug, myListings]);

  const revenueChartData = useMemo(() => {
    const map = new Map();
    myOrders.forEach((order) => {
      order.items.forEach((item) => {
        if (
          slugify(item.sellerName || '') === activeShopSlug ||
          item.sellerSlug === activeShopSlug ||
          myListings.some((l) => l.id === item.productId)
        ) {
          const shortName = String(item.title || '').slice(0, 20);
          map.set(shortName, (map.get(shortName) || 0) + Number(item.priceINR) * Number(item.qty));
        }
      });
    });
    if (map.size === 0 && myListings.length > 0) {
      return myListings.slice(0, 5).map((p) => ({
        name: p.title.en.slice(0, 18),
        revenue: p.priceINR * Math.max(1, Math.min(5, Math.round(p.reviewCount / 40))),
      }));
    }
    return Array.from(map.entries()).map(([name, revenue]) => ({ name, revenue }));
  }, [myOrders, activeShopSlug, myListings]);

  const handleSaveShopProfile = (e) => {
    e.preventDefault();
    if (currentUser?.role === 'seller') {
      updateCurrentUserProfile({
        shopName: sellerProfile.shopName,
        phone: sellerProfile.whatsappNumber,
        district: sellerProfile.district,
      });
    } else {
      addToast('Shop profile updated!', { variant: 'success' });
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 rounded-3xl border border-stone-200 bg-gradient-to-r from-[#064E3B] to-[#065F46] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25">
            <Store className="h-7 w-7 text-amber-200" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-200">
              {t.sellerPortal}
            </span>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">{activeShopName}</h1>
            <p className="text-xs text-emerald-100/85">
              {sellerProfile.district} • {myListings.length} {t.kpiListings} • {myOrders.length} {t.orders}
            </p>
          </div>
        </div>

        <Link
          to={`/shop/${activeShopSlug}`}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-extrabold text-[#1C1917] shadow-sm hover:bg-amber-50 transition-colors"
        >
          <ExternalLink className="h-3.5 w-3.5 text-[#065F46]" />
          {t.visitStorefront}
        </Link>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'studio', label: t.studioBadge, icon: Sparkles },
          { id: 'listings', label: `${t.tabMyListings} (${myListings.length})`, icon: Package },
          { id: 'orders', label: `${t.tabIncomingOrders} (${myOrders.length})`, icon: ShoppingBag },
          { id: 'analytics', label: t.tabAnalytics, icon: BarChart3 },
        ].map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap ${
                active
                  ? 'bg-[#C2410C] text-white shadow-sm'
                  : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Body */}
      {tab === 'studio' ? (
        <SellerStudio embedded />
      ) : tab === 'listings' ? (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-3">
          {myListings.length === 0 ? (
            <p className="py-10 text-center text-xs font-medium text-stone-500">
              {t.noSellerListings}
            </p>
          ) : (
            <div className="divide-y divide-stone-100">
              {myListings.map((product) => (
                <div
                  key={product.id}
                  className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.image}
                      alt={getLocalizedText(product.title, language)}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover bg-stone-100"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="truncate text-sm font-extrabold text-[#1C1917]">
                          {getLocalizedText(product.title, language)}
                        </span>
                        {product.moderationStatus === 'hidden' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                            <EyeOff className="h-3 w-3" />
                            {t.hiddenBadge}
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                            {t.liveBadge}
                          </span>
                        )}
                        {product.giReviewStatus === 'pending' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-200">
                            <Clock className="h-3 w-3" />
                            {t.giPendingBadge}
                          </span>
                        )}
                        {product.isGITagged && product.giReviewStatus === 'approved' && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#065F46] px-2 py-0.5 text-[10px] font-bold text-white">
                            <ShieldCheck className="h-3 w-3" />
                            {t.giBadge}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs text-stone-500">
                        {formatINR(product.priceINR)} • {product.district} • {product.category}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Stock stepper */}
                    <div className="inline-flex items-center rounded-full border border-stone-200 bg-[#FAF9F6] px-1">
                      <span className="px-2 text-[10.5px] font-bold text-stone-500">{t.stockLabel}:</span>
                      <button
                        type="button"
                        onClick={() => updateProductStock(product.id, (product.stock || 0) - 1)}
                        className="p-1 text-stone-600 hover:text-[#1C1917]"
                        aria-label="Decrease stock"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-extrabold tabular-nums">
                        {product.stock ?? 0}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateProductStock(product.id, (product.stock || 0) + 1)}
                        className="p-1 text-stone-600 hover:text-[#1C1917]"
                        aria-label="Increase stock"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>

                    <Link
                      to={`/product/${product.id}`}
                      className="rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-bold text-stone-700 hover:bg-stone-50"
                    >
                      {t.viewListing}
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        if (confirmDeleteId !== product.id) {
                          setConfirmDeleteId(product.id);
                          setTimeout(() => setConfirmDeleteId(null), 4000);
                          return;
                        }
                        deleteProduct(product.id);
                        setConfirmDeleteId(null);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                        confirmDeleteId === product.id
                          ? 'bg-red-600 text-white'
                          : 'border border-red-200 bg-white text-red-600 hover:bg-red-50'
                      }`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {confirmDeleteId === product.id ? 'Confirm?' : t.deleteListing}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : tab === 'orders' ? (
        <section className="space-y-3">
          {myOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-stone-300 bg-white py-14 text-center text-xs font-semibold text-stone-500">
              {t.noSellerOrdersYet}
            </div>
          ) : (
            myOrders.map((order) => (
              <div
                key={`${order.orderId}-${order.createdAt}`}
                className="rounded-3xl border border-stone-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                      #{order.orderId}
                    </span>
                    <span className="ml-2 text-xs text-stone-500">
                      {order.customerName} • {order.district || 'J&K'}
                    </span>
                  </div>
                  <select
                    value={order.status || 'new'}
                    onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                    aria-label="Order fulfillment status"
                    className="rounded-full border border-stone-300 bg-[#FAF9F6] px-3 py-1 text-xs font-bold text-[#1C1917] focus:border-[#065F46] focus:outline-none"
                  >
                    <option value="new">{t.statusNew}</option>
                    <option value="packed">{t.statusPacked}</option>
                    <option value="shipped">{t.statusShipped}</option>
                    <option value="delivered">{t.statusDelivered}</option>
                  </select>
                </div>

                <div className="space-y-1.5 text-xs text-stone-700">
                  {order.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="flex justify-between gap-2">
                      <span>
                        {item.qty}× {item.title}
                      </span>
                      <span className="font-bold tabular-nums">
                        {formatINR(item.priceINR * item.qty)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
                  <span className="text-xs font-medium text-stone-500 truncate max-w-md">
                    {order.address || 'Pickup / TBD'}
                  </span>
                  <a
                    href={`https://wa.me/${sanitizePhone(order.customerPhone)}?text=${encodeURIComponent(
                      `Namaste ${order.customerName}! Update on your TawiKart order #${order.orderId}: status is now ${order.status}.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                  >
                    <MessageCircle className="h-3 w-3" />
                    Message Buyer
                  </a>
                </div>
              </div>
            ))
          )}
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiRevenue}</div>
                <div className="mt-1 text-2xl font-extrabold text-[#065F46] tabular-nums">
                  {formatINR(shopRevenue)}
                </div>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiOrders}</div>
                <div className="mt-1 text-2xl font-extrabold text-[#1C1917] tabular-nums">
                  {myOrders.length}
                </div>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-4">
                <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiListings}</div>
                <div className="mt-1 text-2xl font-extrabold text-[#C2410C] tabular-nums">
                  {myListings.length}
                </div>
              </div>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs">
              <h2 className="mb-4 text-sm font-extrabold text-[#1C1917]">
                {t.chartSellerProducts}
              </h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revenueChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Bar dataKey="revenue" fill="#C2410C" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSaveShopProfile}
            className="space-y-3.5 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <h2 className="text-sm font-extrabold text-[#1C1917]">{t.sellerProfileTitle}</h2>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.shopNameLabel}</label>
              <input
                type="text"
                value={sellerProfile.shopName}
                onChange={(e) => setSellerProfile({ ...sellerProfile, shopName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.sellerWhatsAppLabel}</label>
              <input
                type="text"
                value={sellerProfile.whatsappNumber}
                onChange={(e) =>
                  setSellerProfile({ ...sellerProfile, whatsappNumber: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-stone-700">{t.sellerDistrictLabel}</label>
              <select
                value={sellerProfile.district}
                onChange={(e) => setSellerProfile({ ...sellerProfile, district: e.target.value })}
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-semibold"
              >
                {SELLER_DISTRICTS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.label[language] || d.label.en}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full rounded-full bg-[#065F46] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#064E3B]"
            >
              {t.saveProfile}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}
