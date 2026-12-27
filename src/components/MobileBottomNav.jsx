import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Heart, Sparkles, MessageSquareText, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function MobileBottomNav() {
  const {
    t,
    cartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsConciergeOpen,
  } = useStore();
  const location = useLocation();

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-40 border-t border-stone-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden shadow-[0_-4px_16px_rgba(28,25,23,0.06)]"
      aria-label="Mobile navigation"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        <Link
          to="/"
          className={`flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold transition-colors ${
            location.pathname === '/' ? 'text-[#C2410C]' : 'text-stone-500'
          }`}
        >
          <Home className="h-5 w-5" />
          <span>{t.home}</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsWishlistOpen(true)}
          className="relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold text-stone-500 hover:text-[#1C1917]"
        >
          <Heart className="h-5 w-5" />
          <span>{t.wishlist}</span>
          {wishlist.length > 0 && (
            <span className="absolute right-3 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9.5px] font-bold text-white">
              {wishlist.length}
            </span>
          )}
        </button>

        <Link
          to="/sell"
          className="flex flex-col items-center gap-0.5 py-1.5 text-[10.5px] font-bold text-[#C2410C]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C2410C] text-white shadow-sm">
            <Sparkles className="h-4 w-4 text-amber-200" />
          </span>
          <span>{t.sellShort}</span>
        </Link>

        <button
          type="button"
          onClick={() => setIsConciergeOpen(true)}
          className="flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold text-[#065F46]"
        >
          <MessageSquareText className="h-5 w-5" />
          <span>{t.conciergeShort}</span>
        </button>

        <button
          type="button"
          onClick={() => setIsCartOpen(true)}
          className="relative flex flex-col items-center gap-0.5 py-2 text-[10.5px] font-semibold text-stone-600"
        >
          <ShoppingCart className="h-5 w-5" />
          <span>{t.cart}</span>
          {cartCount > 0 && (
            <span className="absolute right-3 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C2410C] px-1 text-[9.5px] font-bold text-white tabular-nums">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </nav>
  );
}
