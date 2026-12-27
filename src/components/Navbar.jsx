import React, { useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Search,
  X,
  ShoppingCart,
  Heart,
  Package,
  Sparkles,
  Settings,
  MessageSquareText,
  Globe,
  MapPin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { LANGUAGES, DISTRICTS } from '../data/constants';
import BrandLogo from './BrandLogo';
import AccountMenu from './AccountMenu';

export default function Navbar() {
  const {
    t,
    language,
    setLanguage,
    searchQuery,
    setSearchQuery,
    selectedDistrict,
    setSelectedDistrict,
    cartCount,
    wishlist,
    orders,
    apiStatus,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsOrdersOpen,
    setIsConciergeOpen,
    setIsSettingsOpen,
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (location.pathname !== '/' && !location.pathname.startsWith('/product/')) {
      navigate('/');
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (location.pathname !== '/') navigate('/');
    const grid = document.getElementById('marketplace-grid');
    if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleQuickDistrict = (districtId) => {
    setSelectedDistrict(districtId);
    if (location.pathname !== '/') navigate('/');
    setTimeout(() => {
      const grid = document.getElementById('marketplace-grid');
      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-white/95 backdrop-blur-md shadow-[0_1px_3px_rgba(28,25,23,0.05)]">
      {/* Row 1: Brand + Live Search + Utility Icons & Cart */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:px-6 lg:gap-5 lg:px-8">
        <Link to="/" className="shrink-0" aria-label="TawiKart Home">
          <BrandLogo />
        </Link>

        {/* Search bar (Desktop + Tablet) */}
        <form onSubmit={handleSearchSubmit} className="hidden min-w-0 flex-1 md:flex" role="search">
          <div className="relative flex w-full max-w-2xl items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-stone-400" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full rounded-full border border-stone-300 bg-[#FAF9F6] py-2 pl-10 pr-9 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C2410C]/15 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 rounded-full p-0.5 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>

          {/* Right utility cluster */}
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/docs"
            className="hidden xl:inline-flex items-center rounded-full px-2.5 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-100 hover:text-[#1C1917] transition-colors whitespace-nowrap"
          >
            {t.docsLink}
          </Link>
          {/* AI Status / Settings pill */}
          <button
            type="button"
            onClick={() => setIsSettingsOpen(true)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
              apiStatus.isLive
                ? 'border-emerald-200 bg-emerald-50 text-[#065F46] hover:bg-emerald-100'
                : 'border-amber-200 bg-amber-50 text-amber-900 hover:bg-amber-100'
            }`}
            title={t.settings}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiStatus.isLive ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span className="hidden sm:inline">
              {apiStatus.isLive ? t.liveGemini : t.demoMode}
            </span>
            <Settings className="h-3.5 w-3.5 opacity-80" />
          </button>

          {/* Wishlist */}
          <button
            type="button"
            onClick={() => setIsWishlistOpen(true)}
            className="relative hidden md:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
            aria-label={t.wishlist}
            title={t.wishlist}
          >
            <Heart className="h-4.5 w-4.5" />
            <span className="hidden xl:inline">{t.wishlist}</span>
            {wishlist.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white tabular-nums">
                {wishlist.length}
              </span>
            )}
          </button>

          {/* Order History */}
          <button
            type="button"
            onClick={() => setIsOrdersOpen(true)}
            className="relative hidden sm:inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100 transition-colors"
            aria-label={t.orders}
            title={t.orders}
          >
            <Package className="h-4.5 w-4.5" />
            <span className="hidden xl:inline">{t.orders}</span>
            {orders.length > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-[#065F46] px-1 text-[10px] font-bold text-white tabular-nums">
                {orders.length}
              </span>
            )}
          </button>

          {/* Unified Account & Quick Role Switcher */}
          <AccountMenu />

          {/* Cart */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative inline-flex items-center gap-2 rounded-full bg-[#1C1917] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#C2410C] transition-colors shadow-sm"
            aria-label={`${t.cart} (${cartCount})`}
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="hidden sm:inline">{t.cart}</span>
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-300 px-1.5 text-[11px] font-extrabold text-[#1C1917] tabular-nums">
              {cartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="px-4 pb-2 md:hidden">
        <form onSubmit={handleSearchSubmit} role="search" className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-4 w-4 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full rounded-full border border-stone-300 bg-[#FAF9F6] py-1.5 pl-9 pr-8 text-sm text-[#1C1917] placeholder:text-stone-400 focus:border-[#C2410C] focus:bg-white focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 rounded-full p-0.5 text-stone-400 hover:text-stone-700"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </form>
      </div>

      {/* Row 2: Secondary Amazon-style Bar (District quick links, Language Toggle, Concierge, Seller CTA) */}
      <div className="border-t border-stone-100 bg-[#FAF9F6]">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6 lg:px-8">
          {/* Quick districts strip (Desktop) */}
          <div className="hidden lg:flex min-w-0 items-center gap-1 overflow-x-auto no-scrollbar">
            <span className="mr-1 inline-flex shrink-0 items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-stone-500">
              <MapPin className="h-3 w-3 text-[#C2410C]" />
            </span>
            {DISTRICTS.slice(0, 7).map((d) => {
              const active = selectedDistrict === d.id && location.pathname === '/';
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => handleQuickDistrict(d.id)}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#065F46] text-white'
                      : 'text-stone-600 hover:bg-stone-200/70 hover:text-[#1C1917]'
                  }`}
                >
                  {d.label[language] || d.label.en}
                </button>
              );
            })}
          </div>

          {/* Right controls: Language Toggle + Concierge + Become a Seller */}
          <div className="flex w-full items-center justify-between gap-2 lg:w-auto lg:justify-end">
            {/* Language Toggle */}
            <div
              className="inline-flex items-center rounded-full border border-stone-200 bg-white p-0.5 shadow-2xs"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-stone-400 shrink-0 hidden sm:block" />
              {LANGUAGES.map((lang) => {
                const active = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setLanguage(lang.code)}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#1C1917] text-white shadow-2xs'
                        : 'text-stone-600 hover:text-[#1C1917]'
                    }`}
                  >
                    {lang.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {/* AI Gift Concierge */}
              <button
                type="button"
                onClick={() => setIsConciergeOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#065F46]/25 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-[#065F46] hover:bg-[#065F46] hover:text-white transition-colors whitespace-nowrap"
              >
                <MessageSquareText className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{t.aiConcierge}</span>
                <span className="sm:hidden">{t.conciergeShort}</span>
              </button>

              {/* Become a Seller CTA */}
              <Link
                to="/seller"
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold shadow-sm transition-colors whitespace-nowrap ${
                  location.pathname === '/sell' || location.pathname === '/seller'
                    ? 'bg-[#9A3412] text-white ring-2 ring-[#C2410C]/30'
                    : 'bg-[#C2410C] text-white hover:bg-[#9A3412]'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-amber-200" />
                <span className="hidden sm:inline">{t.becomeSeller}</span>
                <span className="sm:hidden">{t.sellShort}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
