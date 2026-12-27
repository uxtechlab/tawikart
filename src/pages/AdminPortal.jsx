import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  BarChart3,
  PackageCheck,
  Store,
  ShoppingBag,
  Settings,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  Ban,
  ExternalLink,
  Trash2,
  Sparkles,
  Plus,
  Loader2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useStore } from '../context/StoreContext';
import { formatINR, getLocalizedText } from '../utils/format';
import { PRODUCT_CATEGORIES, SELLER_DISTRICTS } from '../data/constants';
import { generateListingFromVoice } from '../services/geminiService';

const PIE_COLORS = ['#1D4ED8', '#065F46', '#C2410C'];

export default function AdminPortal() {
  const {
    t,
    language,
    products,
    orders,
    sellerMeta,
    moderateProduct,
    deleteProduct,
    addProduct,
    toggleSellerMeta,
    updateOrderStatus,
    settings,
    setIsSettingsOpen,
    resetDemoData,
    addToast,
  } = useStore();

  const [tab, setTab] = useState('overview');
  const [modFilter, setModFilter] = useState('all');
  const [payFilter, setPayFilter] = useState('all');
  const [confirmReset, setConfirmReset] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [houseDraft, setHouseDraft] = useState({
    prompt: '',
    title_en: '',
    description_en: '',
    category: 'Handicrafts',
    priceINR: '',
    district: 'Srinagar',
    unit: '1 Unit',
    imageUrl: '',
    isGITagged: true,
    isPopular: true,
  });

  const houseProducts = useMemo(
    () => products.filter((p) => p.isHouseBrand || p.sellerSlug === 'tawikart-originals'),
    [products]
  );

  const handleAdminAiFill = async () => {
    if (!houseDraft.prompt.trim()) return;
    setAiBusy(true);
    try {
      const res = await generateListingFromVoice({
        transcript: houseDraft.prompt.trim(),
        apiKey: settings.apiKey,
        model: settings.model,
        forceDemoMode: settings.forceDemoMode,
        defaultDistrict: houseDraft.district,
      });
      const l = res.listing;
      setHouseDraft((prev) => ({
        ...prev,
        title_en: l.title_en,
        description_en: l.description_en,
        title_hi: l.title_hi,
        title_dogri: l.title_dogri,
        description_hi: l.description_hi,
        description_dogri: l.description_dogri,
        category: l.category,
        priceINR: String(l.suggestedPriceINR),
        district: l.district,
        unit: l.unit || '1 Unit',
        isGITagged: Boolean(l.isGITagged),
      }));
      addToast(
        res.source === 'live'
          ? 'Gemini drafted your TawiKart Original!'
          : 'Demo AI drafted your TawiKart Original!',
        { variant: 'success' }
      );
    } finally {
      setAiBusy(false);
    }
  };

  const handleCreateHouseProduct = (e) => {
    e.preventDefault();
    if (!houseDraft.title_en.trim() || !Number(houseDraft.priceINR)) return;
    const created = addProduct(
      {
        title_en: houseDraft.title_en.trim(),
        title_hi: houseDraft.title_hi || houseDraft.title_en.trim(),
        title_dogri: houseDraft.title_dogri || houseDraft.title_en.trim(),
        description_en: houseDraft.description_en.trim() || 'Official TawiKart Originals quality-checked J&K product.',
        description_hi: houseDraft.description_hi || houseDraft.description_en.trim(),
        description_dogri: houseDraft.description_dogri || houseDraft.description_en.trim(),
        category: houseDraft.category,
        suggestedPriceINR: Number(houseDraft.priceINR),
        district: houseDraft.district,
        unit: houseDraft.unit || '1 Unit',
        isGITagged: Boolean(houseDraft.isGITagged),
        isHouseBrand: true,
        isPopular: Boolean(houseDraft.isPopular),
        image: houseDraft.imageUrl.trim() || '/images/basohli-miniature.jpg',
        fallbackImage: '/images/basohli-miniature.jpg',
        tags: ['tawikart-originals', 'house-brand', houseDraft.district.toLowerCase()],
      },
      {
        shopName: 'TawiKart Originals',
        whatsappNumber: settings.marketplaceWhatsApp || '919999999999',
        district: houseDraft.district,
        isHouseBrand: true,
      }
    );
    addToast(`Published TawiKart Original: ${created.title.en}`, {
      variant: 'success',
      actionLabel: 'View Store',
      actionTo: '/shop/tawikart-originals',
    });
    setHouseDraft({
      prompt: '',
      title_en: '',
      description_en: '',
      category: 'Handicrafts',
      priceINR: '',
      district: 'Srinagar',
      unit: '1 Unit',
      imageUrl: '',
      isGITagged: true,
      isPopular: true,
    });
  };

  const sellersList = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      if (!map.has(p.sellerSlug)) {
        const meta = sellerMeta[p.sellerSlug] || { verified: false, suspended: false };
        map.set(p.sellerSlug, {
          sellerSlug: p.sellerSlug,
          sellerName: p.sellerName,
          district: p.district,
          listings: 0,
          giCount: 0,
          revenue: 0,
          verified: Boolean(meta.verified),
          suspended: Boolean(meta.suspended),
        });
      }
      const row = map.get(p.sellerSlug);
      row.listings += 1;
      if (p.isGITagged) row.giCount += 1;
    });
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const slug = item.sellerSlug;
        if (slug && map.has(slug)) {
          map.get(slug).revenue += Number(item.priceINR) * Number(item.qty);
        }
      });
    });
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue || b.listings - a.listings);
  }, [products, orders, sellerMeta]);

  const gmv = useMemo(
    () => orders.reduce((sum, o) => sum + Number(o.totalINR || 0), 0),
    [orders]
  );
  const giPendingCount = useMemo(
    () => products.filter((p) => p.giReviewStatus === 'pending').length,
    [products]
  );

  const districtChartData = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      order.items.forEach((item) => {
        const d = (item.district || order.district || 'Jammu').split(' ')[0];
        map.set(d, (map.get(d) || 0) + Number(item.priceINR) * Number(item.qty));
      });
    });
    return Array.from(map.entries())
      .map(([district, revenue]) => ({ district, revenue }))
      .sort((a, b) => b.revenue - a.revenue);
  }, [orders]);

  const paymentChartData = useMemo(() => {
    const counts = { Razorpay: 0, 'UPI QR': 0, WhatsApp: 0 };
    orders.forEach((o) => {
      if (o.paymentMethod === 'razorpay') counts.Razorpay += 1;
      else if (o.paymentMethod === 'upi') counts['UPI QR'] += 1;
      else counts.WhatsApp += 1;
    });
    return Object.entries(counts)
      .filter(([, value]) => value > 0)
      .map(([name, value]) => ({ name, value }));
  }, [orders]);

  const filteredModProducts = useMemo(() => {
    if (modFilter === 'pending') return products.filter((p) => p.giReviewStatus === 'pending');
    if (modFilter === 'hidden') return products.filter((p) => p.moderationStatus === 'hidden');
    if (modFilter === 'gi') return products.filter((p) => p.isGITagged);
    return products;
  }, [products, modFilter]);

  const filteredOrders = useMemo(() => {
    if (payFilter === 'all') return orders;
    return orders.filter((o) => o.paymentMethod === payFilter);
  }, [orders, payFilter]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <section className="flex flex-col gap-4 rounded-3xl border border-stone-800 bg-[#1C1917] p-5 text-white shadow-md sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-300/15 ring-1 ring-amber-300/30">
            <ShieldCheck className="h-7 w-7 text-amber-300" />
          </div>
          <div>
            <span className="inline-block rounded-full bg-amber-300/15 px-2.5 py-0.5 text-[10.5px] font-bold text-amber-200">
              {t.roleAdmin}
            </span>
            <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">{t.adminConsole}</h1>
            <p className="text-xs text-stone-400">
              TawiKart Platform Operations • {products.length} {t.kpiListings} • {sellersList.length} {t.kpiSellers}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsSettingsOpen(true)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 text-xs font-bold text-white ring-1 ring-white/20 hover:bg-white/20 transition-colors"
        >
          <Settings className="h-4 w-4 text-amber-200" />
          {t.settings}
        </button>
      </section>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'overview', label: t.tabOverview, icon: BarChart3 },
          { id: 'originals', label: `${t.houseBrandBadge} (${houseProducts.length})`, icon: Sparkles },
          { id: 'moderation', label: `${t.tabModeration} (${giPendingCount})`, icon: PackageCheck },
          { id: 'sellers', label: `${t.tabSellers} (${sellersList.length})`, icon: Store },
          { id: 'orders', label: `${t.tabAllOrders} (${orders.length})`, icon: ShoppingBag },
          { id: 'settings', label: t.settings, icon: Settings },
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
                  ? 'bg-[#1C1917] text-amber-200 shadow-sm'
                  : 'bg-white text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiGmv}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#065F46] tabular-nums">
                {formatINR(gmv)}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiOrders}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#1C1917] tabular-nums">
                {orders.length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiSellers}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#1D4ED8] tabular-nums">
                {sellersList.filter((s) => !s.suspended).length}
              </div>
            </div>
            <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-2xs">
              <div className="text-[11px] font-bold uppercase text-stone-400">{t.kpiGiPending}</div>
              <div className="mt-1 text-2xl font-extrabold text-[#C2410C] tabular-nums">
                {giPendingCount}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7">
              <h2 className="mb-4 text-sm font-extrabold text-[#1C1917]">
                {t.chartDistrictRev}
              </h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={districtChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="district" tick={{ fontSize: 11, fill: '#57534E' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#57534E' }} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Bar dataKey="revenue" fill="#065F46" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5">
              <h2 className="mb-4 text-sm font-extrabold text-[#1C1917]">
                {t.chartPaymentMix}
              </h2>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentChartData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {paymentChartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={28} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TawiKart Originals (Amazon Basics–style House Brand Manager) */}
      {tab === 'originals' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleCreateHouseProduct}
            className="space-y-3.5 rounded-3xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-sm font-extrabold text-[#1C1917]">
                <Sparkles className="h-4 w-4 text-[#C2410C]" />
                Add {t.houseBrandBadge}
              </h2>
              <Link
                to="/shop/tawikart-originals"
                className="text-[11px] font-bold text-[#065F46] hover:underline"
              >
                View House Store
              </Link>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3 space-y-2">
              <label className="block text-[11px] font-bold text-amber-950">
                AI Quick Draft (Gemini)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={houseDraft.prompt}
                  onChange={(e) => setHouseDraft({ ...houseDraft, prompt: e.target.value })}
                  placeholder="e.g., Kashmir Khatamband walnut coasters set of 6, 899"
                  className="flex-1 rounded-xl border border-amber-300 bg-white px-3 py-1.5 text-xs focus:outline-none"
                />
                <button
                  type="button"
                  disabled={aiBusy || !houseDraft.prompt.trim()}
                  onClick={handleAdminAiFill}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#1C1917] px-3 py-1.5 text-xs font-bold text-amber-200 disabled:opacity-45"
                >
                  {aiBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  AI Fill
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700">{t.productTitleLabel}</label>
              <input
                type="text"
                required
                value={houseDraft.title_en}
                onChange={(e) => setHouseDraft({ ...houseDraft, title_en: e.target.value })}
                placeholder="Kashmir Khatamband Coaster Set"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700">{t.descriptionLabel}</label>
              <textarea
                rows={2}
                value={houseDraft.description_en}
                onChange={(e) => setHouseDraft({ ...houseDraft, description_en: e.target.value })}
                className="mt-1 w-full resize-none rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-stone-700">{t.categoryLabel}</label>
                <select
                  value={houseDraft.category}
                  onChange={(e) => setHouseDraft({ ...houseDraft, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-2.5 py-2 text-xs"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label[language] || c.label.en}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700">{t.priceLabel}</label>
                <input
                  type="number"
                  required
                  min="20"
                  value={houseDraft.priceINR}
                  onChange={(e) => setHouseDraft({ ...houseDraft, priceINR: e.target.value })}
                  placeholder="899"
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-stone-700">{t.sellerDistrictLabel}</label>
                <select
                  value={houseDraft.district}
                  onChange={(e) => setHouseDraft({ ...houseDraft, district: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-2.5 py-2 text-xs"
                >
                  {SELLER_DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>{d.label[language] || d.label.en}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-stone-700">{t.unitLabel}</label>
                <input
                  type="text"
                  value={houseDraft.unit}
                  onChange={(e) => setHouseDraft({ ...houseDraft, unit: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-stone-700">Online Image URL (optional HTTPS)</label>
              <input
                type="url"
                value={houseDraft.imageUrl}
                onChange={(e) => setHouseDraft({ ...houseDraft, imageUrl: e.target.value })}
                placeholder="https://... (defaults to local craft photo if blank)"
                className="mt-1 w-full rounded-xl border border-stone-300 bg-[#FAF9F6] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-3 text-xs font-bold">
              <label className="inline-flex items-center gap-1.5 text-[#065F46]">
                <input
                  type="checkbox"
                  checked={houseDraft.isGITagged}
                  onChange={(e) => setHouseDraft({ ...houseDraft, isGITagged: e.target.checked })}
                  className="accent-[#065F46]"
                />
                {t.giBadge}
              </label>
              <label className="inline-flex items-center gap-1.5 text-[#C2410C]">
                <input
                  type="checkbox"
                  checked={houseDraft.isPopular}
                  onChange={(e) => setHouseDraft({ ...houseDraft, isPopular: e.target.checked })}
                  className="accent-[#C2410C]"
                />
                Feature in Popular
              </label>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-extrabold text-amber-200 hover:bg-[#C2410C] hover:text-white transition-colors"
            >
              <Plus className="h-4 w-4" />
              Publish Under TawiKart Originals
            </button>
          </form>

          <div className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7 space-y-3">
            <h2 className="text-sm font-extrabold text-[#1C1917]">
              {t.originalsHeading} ({houseProducts.length})
            </h2>
            <div className="divide-y divide-stone-100">
              {houseProducts.map((product) => (
                <div key={product.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={product.image}
                      alt={getLocalizedText(product.title, language)}
                      onError={(e) => {
                        if (product.fallbackImage && e.currentTarget.src !== window.location.origin + product.fallbackImage) {
                          e.currentTarget.src = product.fallbackImage;
                        }
                      }}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover bg-stone-100"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold text-[#1C1917]">
                        {getLocalizedText(product.title, language)}
                      </div>
                      <div className="text-xs text-stone-500">
                        {formatINR(product.priceINR)} • {product.district} • {product.isGITagged ? t.giBadge : t.houseBrandBadge}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <Link
                      to={`/product/${product.id}`}
                      className="rounded-full border border-stone-200 px-3 py-1 text-[11px] font-bold text-stone-700 hover:bg-stone-100"
                    >
                      {t.viewListing}
                    </Link>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product.id)}
                      className="rounded-full border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                      aria-label={t.deleteListing}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Moderation & GI Tab */}
      {tab === 'moderation' && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: `${t.statusFilterAll} (${products.length})` },
              { id: 'pending', label: `${t.giPendingBadge} (${giPendingCount})` },
              { id: 'gi', label: t.giBadge },
              { id: 'hidden', label: t.hiddenBadge },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setModFilter(f.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold transition-colors ${
                  modFilter === f.id
                    ? 'bg-[#C2410C] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-stone-100">
            {filteredModProducts.map((product) => (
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
                      {product.moderationStatus === 'hidden' && (
                        <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                          {t.hiddenBadge}
                        </span>
                      )}
                      {product.giReviewStatus === 'pending' && (
                        <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900 ring-1 ring-amber-200">
                          {t.giPendingBadge}
                        </span>
                      )}
                      {product.isGITagged && product.giReviewStatus !== 'pending' && (
                        <span className="rounded-full bg-[#065F46] px-2 py-0.5 text-[10px] font-bold text-white">
                          {t.giBadge}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-stone-500">
                      {product.sellerName} • {product.district} • {formatINR(product.priceINR)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  {product.giReviewStatus === 'pending' || !product.isGITagged ? (
                    <button
                      type="button"
                      onClick={() =>
                        moderateProduct(product.id, { isGITagged: true, giReviewStatus: 'approved' })
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {t.approveGi}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        moderateProduct(product.id, { isGITagged: false, giReviewStatus: 'rejected' })
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-900 ring-1 ring-amber-200 hover:bg-amber-100"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      {t.revokeGi}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() =>
                      moderateProduct(product.id, {
                        moderationStatus:
                          product.moderationStatus === 'hidden' ? 'approved' : 'hidden',
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-bold text-stone-700 hover:bg-stone-100"
                  >
                    {product.moderationStatus === 'hidden' ? (
                      <>
                        <Eye className="h-3.5 w-3.5" />
                        {t.unhideListing}
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" />
                        {t.hideListing}
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProduct(product.id)}
                    className="inline-flex items-center rounded-full border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50"
                    aria-label={t.deleteListing}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Sellers Tab */}
      {tab === 'sellers' && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sellersList.map((seller) => (
            <div
              key={seller.sellerSlug}
              className="flex flex-col rounded-3xl border border-stone-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="truncate text-sm font-extrabold text-[#1C1917]">
                    {seller.sellerName}
                  </div>
                  <div className="text-xs text-stone-500">{seller.district}</div>
                </div>
                <div className="flex shrink-0 gap-1">
                  {seller.verified && (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-[#065F46]">
                      {t.verifiedBadgeShort}
                    </span>
                  )}
                  {seller.suspended && (
                    <span className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-bold text-red-700">
                      {t.suspendedBadge}
                    </span>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-2xl bg-[#FAF9F6] p-2.5 text-center text-xs">
                <div>
                  <div className="font-extrabold text-[#1C1917] tabular-nums">{seller.listings}</div>
                  <div className="text-[10px] text-stone-500">{t.kpiListings}</div>
                </div>
                <div>
                  <div className="font-extrabold text-[#065F46] tabular-nums">{seller.giCount}</div>
                  <div className="text-[10px] text-stone-500">GI</div>
                </div>
                <div>
                  <div className="font-extrabold text-[#C2410C] tabular-nums">
                    {formatINR(seller.revenue)}
                  </div>
                  <div className="text-[10px] text-stone-500">{t.kpiRevenue}</div>
                </div>
              </div>

              <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    toggleSellerMeta(seller.sellerSlug, { verified: !seller.verified })
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-[#065F46] ring-1 ring-emerald-200 hover:bg-[#065F46] hover:text-white transition-colors"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {seller.verified ? t.unverifySeller : t.verifySeller}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleSellerMeta(seller.sellerSlug, { suspended: !seller.suspended })
                  }
                  className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 transition-colors ${
                    seller.suspended
                      ? 'bg-emerald-50 text-[#065F46] ring-emerald-200'
                      : 'bg-red-50 text-red-700 ring-red-200 hover:bg-red-600 hover:text-white'
                  }`}
                >
                  <Ban className="h-3.5 w-3.5" />
                  {seller.suspended ? t.activateSeller : t.suspendSeller}
                </button>
                <Link
                  to={`/shop/${seller.sellerSlug}`}
                  className="ml-auto inline-flex items-center rounded-full border border-stone-200 p-1.5 text-stone-600 hover:bg-stone-100"
                  aria-label={t.visitStorefront}
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* All Orders Tab */}
      {tab === 'orders' && (
        <section className="rounded-3xl border border-stone-200 bg-white p-5 shadow-xs space-y-4">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'all', label: t.statusFilterAll },
              { id: 'razorpay', label: 'Razorpay' },
              { id: 'upi', label: 'UPI QR' },
              { id: 'whatsapp', label: 'WhatsApp' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setPayFilter(f.id)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                  payFilter === f.id
                    ? 'bg-[#1C1917] text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-stone-200 text-[11px] uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Customer</th>
                  <th className="py-2.5 pr-3">District</th>
                  <th className="py-2.5 pr-3">Method</th>
                  <th className="py-2.5 pr-3">Total</th>
                  <th className="py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredOrders.map((order) => (
                  <tr key={`${order.orderId}-${order.createdAt}`}>
                    <td className="py-3 pr-3 font-extrabold text-[#1C1917] tabular-nums">
                      #{order.orderId}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-bold text-stone-800">{order.customerName}</div>
                      <div className="text-[10.5px] text-stone-400">{order.customerEmail}</div>
                    </td>
                    <td className="py-3 pr-3 text-stone-600">{order.district || 'J&K'}</td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[10.5px] font-bold uppercase text-stone-700">
                        {order.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-extrabold text-[#1C1917] tabular-nums">
                      {formatINR(order.totalINR)}
                    </td>
                    <td className="py-3">
                      <select
                        value={order.status || 'new'}
                        onChange={(e) => updateOrderStatus(order.orderId, e.target.value)}
                        className="rounded-full border border-stone-300 bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-bold text-[#1C1917]"
                      >
                        <option value="new">{t.statusNew}</option>
                        <option value="packed">{t.statusPacked}</option>
                        <option value="shipped">{t.statusShipped}</option>
                        <option value="delivered">{t.statusDelivered}</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Settings Quick Tab */}
      {tab === 'settings' && (
        <section className="max-w-xl rounded-3xl border border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <h2 className="text-base font-extrabold text-[#1C1917]">{t.settingsTitle}</h2>
          <p className="text-xs text-stone-600">
            Configure Gemini AI API key, model (`gemini-3.5-flash-lite`), Force Demo Mode, Razorpay publishable Test Key ID, default WhatsApp number, and UPI Merchant VPA.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#C2410C] transition-colors"
            >
              <Settings className="h-4 w-4" />
              Open Full Settings Modal
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirmReset) {
                  setConfirmReset(true);
                  setTimeout(() => setConfirmReset(false), 4000);
                  return;
                }
                resetDemoData();
                setConfirmReset(false);
              }}
              className={`rounded-full px-5 py-2.5 text-xs font-bold transition-colors ${
                confirmReset
                  ? 'bg-red-600 text-white'
                  : 'border border-red-200 text-red-600 hover:bg-red-50'
              }`}
            >
              {confirmReset ? t.resetConfirmText : t.resetDemoData}
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
