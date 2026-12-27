import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, MessageCircle, Settings } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SELLER_DISTRICTS } from '../data/constants';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const { t, language, setSelectedDistrict, setIsSettingsOpen, setIsConciergeOpen } = useStore();

  return (
    <footer className="mt-14 border-t border-stone-200 bg-[#1C1917] text-stone-300 pb-20 lg:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-5 space-y-3">
            <BrandLogo light />
            <p className="max-w-md text-sm leading-relaxed text-stone-400">
              {t.footerNote}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-950 px-2.5 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-800/70">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.giBadge}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-950/70 px-2.5 py-1 text-xs font-medium text-amber-200 ring-1 ring-orange-800/60">
                <Sparkles className="h-3.5 w-3.5" />
                Gemini AI Powered
              </span>
            </div>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-200">
              {t.shopByDistrict}
            </h3>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SELLER_DISTRICTS.map((d) => (
                <Link
                  key={d.id}
                  to="/"
                  onClick={() => {
                    setSelectedDistrict(d.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="rounded-full bg-stone-800/80 px-2.5 py-1 text-xs text-stone-300 hover:bg-[#C2410C] hover:text-white transition-colors"
                >
                  {d.label[language] || d.label.en}
                </Link>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-200">
              TawiKart
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/sell" className="text-stone-300 hover:text-amber-300 transition-colors">
                  {t.becomeSeller}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsConciergeOpen(true)}
                  className="inline-flex items-center gap-1.5 text-stone-300 hover:text-amber-300 transition-colors"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  {t.aiConcierge}
                </button>
              </li>
              <li>
                <Link to="/docs" className="text-stone-300 hover:text-amber-300 transition-colors">
                  {t.docsLink}
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(true)}
                  className="inline-flex items-center gap-1.5 text-stone-300 hover:text-amber-300 transition-colors"
                >
                  <Settings className="h-3.5 w-3.5" />
                  {t.settings}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-stone-800 pt-5 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} TawiKart — {t.brandTagline}</p>
          <p>{t.footerDisclaimer}</p>
        </div>
      </div>
    </footer>
  );
}
