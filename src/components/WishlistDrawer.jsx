import React, { useEffect } from 'react';
import { X, Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getLocalizedText } from '../utils/format';

export default function WishlistDrawer() {
  const {
    t,
    language,
    wishlistProducts,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useStore();

  useEffect(() => {
    if (!isWishlistOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setIsWishlistOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isWishlistOpen, setIsWishlistOpen]);

  if (!isWishlistOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-tk-fade"
      onClick={() => setIsWishlistOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label={t.savedItems}
    >
      <div
        className="animate-tk-drawer flex h-full w-full max-w-sm flex-col bg-[#FAF9F6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-rose-600 fill-rose-600" />
            <h2 className="text-base font-extrabold text-[#1C1917]">
              {t.savedItems} ({wishlistProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100"
            aria-label={t.close}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {wishlistProducts.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
                <Heart className="h-7 w-7" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-[#1C1917]">{t.emptyWishlistTitle}</h3>
              <p className="mt-1 max-w-xs text-xs text-stone-500">{t.emptyWishlistSub}</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {wishlistProducts.map((product) => (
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
                    <h3 className="text-xs font-bold leading-snug text-[#1C1917] line-clamp-2">
                      {getLocalizedText(product.title, language)}
                    </h3>
                    <div className="mt-0.5 text-[11px] text-stone-500">{product.district}</div>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#1C1917] tabular-nums">
                        {formatINR(product.priceINR)}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            addToCart(product.id, 1);
                            toggleWishlist(product.id);
                            setIsWishlistOpen(false);
                            setIsCartOpen(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-full bg-[#C2410C] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#9A3412]"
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
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
