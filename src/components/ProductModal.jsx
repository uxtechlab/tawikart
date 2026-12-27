import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Star,
  ShieldCheck,
  MapPin,
  Store,
  Heart,
  ShoppingCart,
  MessageCircle,
  Share2,
  Check,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  formatINR,
  getDiscountPercent,
  getLocalizedText,
  buildProductWhatsAppUrl,
  copyToClipboard,
} from '../utils/format';

export default function ProductModal({ product, onClose }) {
  const { language, t, addToCart, isWishlisted, toggleWishlist, addToast, setIsCartOpen } = useStore();
  const [qty, setQty] = useState(1);
  const [copied, setCopied] = useState(false);
  const [imgSrc, setImgSrc] = useState(product?.image || '');

  useEffect(() => {
    setQty(1);
    setImgSrc(product?.image || '');
  }, [product?.id, product?.image]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [product, onClose]);

  if (!product) return null;

  const title = getLocalizedText(product.title, language);
  const description = getLocalizedText(product.description, language);
  const highlights = product.highlights?.[language] || product.highlights?.en || [];
  const originStory = getLocalizedText(product.originStory, language);
  const discount = getDiscountPercent(product.priceINR, product.mrpINR);
  const saved = isWishlisted(product.id);
  const whatsappUrl = buildProductWhatsAppUrl(product, qty, language);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/product/${product.id}`;
    const ok = await copyToClipboard(shareUrl);
    if (ok) {
      setCopied(true);
      addToast(t.linkCopied, { variant: 'info' });
      setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-xs sm:items-center sm:p-4 animate-tk-fade"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="animate-tk-scale relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl md:grid md:grid-cols-12"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.close}
          className="absolute right-3.5 top-3.5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-stone-700 shadow-md hover:bg-stone-100 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Image column */}
        <div className="relative bg-stone-100 md:col-span-6">
          <img
            src={imgSrc || product.image}
            alt={title}
            onError={() => {
              if (product.fallbackImage && imgSrc !== product.fallbackImage) {
                setImgSrc(product.fallbackImage);
              }
            }}
            className="h-60 w-full object-cover sm:h-72 md:h-full"
          />
          <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
            {product.isHouseBrand && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-3 py-1 text-xs font-extrabold text-amber-200 shadow-sm ring-1 ring-amber-300/40">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                {t.houseBrandBadge}
              </span>
            )}
            {product.isGITagged ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#065F46] px-3 py-1 text-xs font-bold text-white shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-200" />
                {product.giTagLabel || t.giBadge}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-3 py-1 text-xs font-semibold text-stone-800 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#C2410C]" />
                {product.giTagLabel || t.localArtisanBadge}
              </span>
            )}
          </div>
        </div>

        {/* Details column */}
        <div className="flex max-h-[60vh] flex-col overflow-y-auto p-5 sm:p-6 md:col-span-6 md:max-h-[88vh]">
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-500">
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-50 px-2.5 py-0.5 text-[#C2410C]">
              <MapPin className="h-3 w-3" />
              {product.district}
            </span>
            <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-stone-600">
              {product.category}
            </span>
          </div>

          <h2 className="mt-2.5 text-xl font-extrabold leading-tight text-[#1C1917] sm:text-2xl">
            {title}
          </h2>

          {/* Rating & Seller */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-stone-800 tabular-nums">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
              {Number(product.rating).toFixed(1)}
              <span className="font-normal text-stone-500">
                ({product.reviewCount} {t.reviews})
              </span>
            </span>
            <Link
              to={`/shop/${product.sellerSlug}`}
              onClick={onClose}
              className="inline-flex items-center gap-1 font-semibold text-[#065F46] hover:underline"
            >
              <Store className="h-3.5 w-3.5" />
              {product.sellerName}
            </Link>
          </div>

          {/* Price */}
          <div className="mt-4 flex flex-wrap items-baseline gap-2 border-y border-stone-100 py-3">
            <span className="text-2xl font-extrabold text-[#1C1917] tabular-nums">
              {formatINR(product.priceINR)}
            </span>
            {product.mrpINR > product.priceINR && (
              <span className="text-sm text-stone-400 line-through tabular-nums">
                {formatINR(product.mrpINR)}
              </span>
            )}
            {discount > 0 && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-[#065F46] tabular-nums">
                {discount}% {t.off}
              </span>
            )}
            {product.unit && (
              <span className="ml-auto text-xs font-medium text-stone-500">{product.unit}</span>
            )}
          </div>

          <p className="mt-3.5 text-sm leading-relaxed text-stone-700">{description}</p>

          {highlights.length > 0 && (
            <div className="mt-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-500">
                {t.highlights}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-stone-700">
                {highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#065F46]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {originStory && (
            <div className="mt-4 rounded-xl border border-amber-100 bg-[#FAF9F6] p-3">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#C2410C]">
                {t.originStory}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-600">{originStory}</p>
            </div>
          )}

          {/* Actions */}
          <div className="mt-5 space-y-2.5 pt-2">
            <div className="flex items-center gap-2.5">
              {/* Qty stepper */}
              <div className="inline-flex items-center rounded-full border border-stone-200 bg-[#FAF9F6]">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-stone-600 hover:text-[#1C1917]"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-bold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(20, q + 1))}
                  className="p-2 text-stone-600 hover:text-[#1C1917]"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product.id, qty);
                  onClose();
                  setIsCartOpen(true);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#C2410C] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#9A3412] transition-colors"
              >
                <ShoppingCart className="h-4 w-4" />
                {t.addToCart} • {formatINR(product.priceINR * qty)}
              </button>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#065F46] px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#064E3B] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                {t.buyOnWhatsApp}
              </a>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
                  saved
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-stone-200 bg-white text-stone-600 hover:border-rose-200 hover:text-rose-600'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`h-4.5 w-4.5 ${saved ? 'fill-current' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone-200 bg-white text-stone-600 hover:border-stone-300 hover:text-[#1C1917] transition-colors"
                aria-label={t.shareProduct}
                title={t.shareProduct}
              >
                {copied ? (
                  <Check className="h-4.5 w-4.5 text-[#065F46]" />
                ) : (
                  <Share2 className="h-4.5 w-4.5" />
                )}
              </button>
            </div>

            <Link
              to={`/shop/${product.sellerSlug}`}
              onClick={onClose}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-200 bg-[#FAF9F6] px-4 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
            >
              <Store className="h-3.5 w-3.5 text-[#065F46]" />
              {t.visitStorefront}: {product.sellerName}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
