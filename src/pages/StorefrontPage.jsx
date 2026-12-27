import React, { useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Store,
  MapPin,
  ShieldCheck,
  Star,
  Copy,
  Check,
  MessageCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import ProductCard from '../components/ProductCard';
import { copyToClipboard, sanitizePhone } from '../utils/format';

export default function StorefrontPage() {
  const { sellerSlug } = useParams();
  const navigate = useNavigate();
  const { visibleProducts: products, t, addToast } = useStore();
  const [copied, setCopied] = useState(false);

  const shopProducts = useMemo(
    () => products.filter((p) => p.sellerSlug === sellerSlug),
    [products, sellerSlug]
  );

  const sellerInfo = useMemo(() => {
    if (shopProducts.length === 0) return null;
    const first = shopProducts[0];
    const giCount = shopProducts.filter((p) => p.isGITagged).length;
    const avgRating = (
      shopProducts.reduce((sum, p) => sum + Number(p.rating || 0), 0) / shopProducts.length
    ).toFixed(1);
    return {
      name: first.sellerName,
      district: first.district,
      whatsappNumber: first.whatsappNumber,
      giCount,
      avgRating,
      totalListings: shopProducts.length,
    };
  }, [shopProducts]);

  const handleCopyShopLink = async () => {
    const url = `${window.location.origin}/shop/${sellerSlug}`;
    const ok = await copyToClipboard(url);
    if (ok) {
      setCopied(true);
      addToast(t.linkCopied, { variant: 'info' });
      setTimeout(() => setCopied(false), 1800);
    }
  };

  if (!sellerInfo) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
          <Store className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-xl font-extrabold text-[#1C1917]">{t.storefrontNotFound}</h1>
        <p className="mt-1 text-sm text-stone-500">{t.storefrontNotFoundSub}</p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-[#C2410C] px-5 py-2 text-xs font-bold text-white hover:bg-[#9A3412]"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.backToMarketplace}
        </Link>
      </main>
    );
  }

  const chatUrl = `https://wa.me/${sanitizePhone(sellerInfo.whatsappNumber)}?text=${encodeURIComponent(
    `Namaste ${sellerInfo.name}! I found your shop on TawiKart.`
  )}`;

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-stone-700 ring-1 ring-stone-200 hover:bg-stone-50"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t.backToMarketplace}
      </Link>

      {/* Storefront Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-stone-200 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#1C1917] p-6 text-white shadow-md sm:p-8">
        <div className="tk-craft-pattern absolute inset-0 opacity-50" aria-hidden="true" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25 backdrop-blur-xs">
              <Store className="h-8 w-8 text-amber-200" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200 ring-1 ring-emerald-300/30">
                  <ShieldCheck className="h-3 w-3" />
                  {t.verifiedSeller}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-amber-200">
                  <MapPin className="h-3 w-3" />
                  {sellerInfo.district}
                </span>
              </div>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {sellerInfo.name}
              </h1>
              <div className="mt-3 flex flex-wrap items-center gap-5 text-xs">
                <div>
                  <span className="text-base font-extrabold text-amber-200 tabular-nums">
                    {sellerInfo.totalListings}
                  </span>{' '}
                  <span className="text-white/80">{t.productsCountLabel}</span>
                </div>
                <div>
                  <span className="text-base font-extrabold text-emerald-200 tabular-nums">
                    {sellerInfo.giCount}
                  </span>{' '}
                  <span className="text-white/80">{t.giCountLabel}</span>
                </div>
                <div className="inline-flex items-center gap-1">
                  <Star className="h-4 w-4 fill-amber-300 text-amber-300" />
                  <span className="text-base font-extrabold text-white tabular-nums">
                    {sellerInfo.avgRating}
                  </span>{' '}
                  <span className="text-white/80">{t.avgRatingLabel}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShopLink}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-extrabold text-[#1C1917] shadow-sm hover:bg-amber-50 transition-colors"
            >
              {copied ? <Check className="h-4 w-4 text-[#065F46]" /> : <Copy className="h-4 w-4" />}
              {copied ? t.linkCopied : t.copyShopLink}
            </button>
            <a
              href={chatUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#C2410C] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-[#EA580C] transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              {t.chatSeller}
            </a>
          </div>
        </div>
      </section>

      {/* Seller Catalog */}
      <section className="mt-7">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
          {shopProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpenProduct={(p) => navigate(`/product/${p.id}`)}
            />
          ))}
        </div>
      </section>
    </main>
  );
}
