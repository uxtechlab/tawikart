import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, ArrowRight, MapPin } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { DISTRICTS } from '../data/constants';

export default function HeroBanner() {
  const { t, language, selectedDistrict, setSelectedDistrict } = useStore();

  const handleDistrictClick = (districtId) => {
    setSelectedDistrict(districtId);
    const grid = document.getElementById('marketplace-grid');
    if (grid) {
      grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
      {/* Compact editorial banner with custom local hero image */}
      <div className="relative overflow-hidden rounded-2xl border border-stone-200/80 bg-[#064E3B] shadow-md">
        <img
          src="/images/hero-jk.jpg"
          alt="Jammu & Kashmir Pashmina shawl, Mongra saffron, Ramban white honey, walnuts, rajmash, and Basohli painting"
          className="absolute inset-0 h-full w-full object-cover object-right opacity-95"
        />
        {/* High-contrast emerald-to-saffron scrim so overlaid text stays crisp on all viewports */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#063E2F]/95 via-[#064E3B]/80 to-[#1C1917]/30"
          aria-hidden="true"
        />
        <div className="tk-craft-pattern absolute inset-0 opacity-60" aria-hidden="true" />

        <div className="relative z-10 flex flex-col justify-between gap-4 px-5 py-6 sm:px-8 sm:py-7 lg:flex-row lg:items-end">
          <div className="max-w-xl space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-amber-200 ring-1 ring-white/20 backdrop-blur-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-300" />
              {t.heroEyebrow}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl lg:text-[34px] leading-[1.15]">
              {t.heroTitle}
            </h1>
            <p className="text-sm leading-relaxed text-stone-100/90 sm:text-[15px]">
              {t.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <Link
                to="/sell"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#C2410C] px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C] transition-colors sm:text-sm"
              >
                <Sparkles className="h-4 w-4 text-amber-200" />
                {t.heroCtaSeller}
              </Link>
              <a
                href="#marketplace-grid"
                className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/30 backdrop-blur-xs hover:bg-white/25 transition-colors sm:text-sm"
              >
                {t.heroCtaExplore}
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="hidden sm:flex shrink-0 items-center gap-2.5 lg:flex-col lg:items-end xl:flex-row">
            {[
              { value: t.heroStatDistricts, sub: 'J&K' },
              { value: t.heroStatCrafts, sub: 'WhatsApp / UPI' },
              { value: t.heroStatAI, sub: 'EN • हि • डो' },
            ].map((stat) => (
              <div
                key={stat.value}
                className="rounded-xl border border-white/15 bg-black/30 px-3.5 py-2 text-left backdrop-blur-sm"
              >
                <div className="text-sm font-extrabold text-amber-200 whitespace-nowrap">
                  {stat.value}
                </div>
                <div className="text-[11px] font-medium text-white/80 whitespace-nowrap">
                  {stat.sub}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Scrollable "Shop by District" Pill Bar */}
      <div className="mt-3.5 flex items-center gap-2">
        <span className="hidden sm:inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#57534E]">
          <MapPin className="h-3.5 w-3.5 text-[#C2410C]" />
          {t.shopByDistrict}:
        </span>
        <div
          className="flex flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
          role="tablist"
          aria-label={t.shopByDistrict}
        >
          {DISTRICTS.map((d) => {
            const active = selectedDistrict === d.id;
            return (
              <button
                key={d.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleDistrictClick(d.id)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'border-[#C2410C] bg-[#C2410C] text-white shadow-sm'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-[#C2410C]/40 hover:bg-orange-50/70'
                }`}
              >
                {d.label[language] || d.label.en}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
