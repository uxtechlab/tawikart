import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShieldCheck, Heart, ShoppingCart, MapPin, Sparkles, Store } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountPercent, getLocalizedText } from '../utils/format';

export default function ProductCard({ product, onOpenProduct }) {
  const { language, t, addToCart, isWishlisted, toggleWishlist } = useStore();
  const [imgSrc, setImgSrc] = useState(product.image);
  const [imgError, setImgError] = useState(false);

  const handleImgError = () => {
    if (product.fallbackImage && imgSrc !== product.fallbackImage) {
      setImgSrc(product.fallbackImage);
      return;
    }
    setImgError(true);
  };

  const title = getLocalizedText(product.title, language);
  const discount = getDiscountPercent(product.priceINR, product.mrpINR);
  const saved = isWishlisted(product.id);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-stone-200/90 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-[0_12px_28px_-12px_rgba(28,25,23,0.16)]">
      {/* Product image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-stone-100">
        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="block h-full w-full text-left focus-visible:outline-offset-[-2px]"
          aria-label={title}
        >
          {!imgError && imgSrc ? (
            <img
              src={imgSrc}
              alt={title}
              loading="lazy"
              onError={handleImgError}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-orange-50 via-amber-50 to-emerald-50 p-4 text-center">
              <Sparkles className="h-8 w-8 text-[#C2410C]/70" />
              <span className="mt-2 text-xs font-semibold text-stone-700 line-clamp-2">
                {title}
              </span>
              <span className="mt-0.5 text-[11px] text-stone-500">{product.district}</span>
            </div>
          )}
        </button>

        {/* Top-left badge */}
        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-wrap gap-1">
          {product.isHouseBrand && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#1C1917] px-2.5 py-0.5 text-[10.5px] font-extrabold text-amber-200 shadow-sm ring-1 ring-amber-300/40">
              <Sparkles className="h-3 w-3 text-amber-300" />
              {t.houseBrandBadge}
            </span>
          )}
          {product.isGITagged ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#065F46] px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
              <ShieldCheck className="h-3 w-3 text-emerald-200" />
              {t.giBadge}
            </span>
          ) : product.isSellerCreated ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#C2410C] px-2.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm">
              <Sparkles className="h-3 w-3 text-amber-200" />
              {t.newSellerBadge}
            </span>
          ) : !product.isHouseBrand ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/92 px-2.5 py-0.5 text-[10.5px] font-semibold text-stone-800 shadow-sm backdrop-blur-xs">
              {t.localArtisanBadge}
            </span>
          ) : null}
        </div>

        {/* Wishlist Heart */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={saved ? 'Remove from saved' : 'Save item'}
          aria-pressed={saved}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full shadow-sm transition-colors ${
            saved
              ? 'bg-rose-600 text-white'
              : 'bg-white/90 text-stone-600 hover:bg-white hover:text-rose-600 backdrop-blur-xs'
          }`}
        >
          <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
        </button>

        {/* Discount badge */}
        {discount >= 5 && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-md bg-[#C2410C]/95 px-1.5 py-0.5 text-[10.5px] font-bold text-white shadow-sm tabular-nums">
            -{discount}%
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-3.5">
        <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-stone-500">
          <span className="inline-flex items-center gap-1 truncate">
            <MapPin className="h-3 w-3 shrink-0 text-[#C2410C]" />
            <span className="truncate">{product.district}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-stone-700 tabular-nums">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {Number(product.rating).toFixed(1)}
            <span className="text-stone-400 font-normal">({product.reviewCount})</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenProduct(product)}
          className="mt-1.5 text-left text-[14.5px] font-bold leading-snug text-[#1C1917] line-clamp-2 hover:text-[#C2410C] transition-colors"
        >
          {title}
        </button>

        <div className="mt-1.5 flex items-center gap-1.5 text-xs">
          <span
            className={`inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold ${
              product.isHouseBrand
                ? 'bg-[#1C1917] text-amber-200'
                : 'bg-emerald-50 text-[#065F46]'
            }`}
          >
            <Store className="h-3 w-3 shrink-0" />
            <Link to={`/shop/${product.sellerSlug}`} className="truncate hover:underline">
              {product.sellerName}
            </Link>
          </span>
        </div>

        {product.unit && (
          <div className="mt-1 text-[11px] font-medium text-stone-400">{product.unit}</div>
        )}

        {/* Footer price + CTA */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-[17px] font-extrabold text-[#1C1917] tabular-nums">
                {formatINR(product.priceINR)}
              </span>
              {product.mrpINR && product.mrpINR > product.priceINR && (
                <span className="text-xs text-stone-400 line-through tabular-nums">
                  {formatINR(product.mrpINR)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => addToCart(product.id, 1)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#C2410C] px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#9A3412] active:scale-[0.98] transition-all"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            <span>{t.addToCart}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
