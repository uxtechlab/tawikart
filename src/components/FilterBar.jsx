import React from 'react';
import { ShieldCheck, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { CATEGORIES } from '../data/constants';

export default function FilterBar({ totalCount }) {
  const {
    t,
    language,
    selectedCategory,
    setSelectedCategory,
    selectedDistrict,
    searchQuery,
    giOnly,
    setGiOnly,
    sortBy,
    setSortBy,
    resetFilters,
  } = useStore();

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedDistrict !== 'All Districts' ||
    Boolean(searchQuery.trim()) ||
    giOnly ||
    sortBy !== 'featured';

  return (
    <div id="marketplace-grid" className="scroll-mt-32 border-b border-stone-200/80 pb-3.5 pt-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        {/* Category pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#1C1917] text-white shadow-sm'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                {cat.label[language] || cat.label.en}
              </button>
            );
          })}
        </div>

        {/* Controls: GI Toggle + Sort + Count */}
        <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-start lg:justify-end">
          {/* GI-Tagged Only Toggle */}
          <button
            type="button"
            onClick={() => setGiOnly((prev) => !prev)}
            aria-pressed={giOnly}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              giOnly
                ? 'border-[#065F46] bg-[#065F46] text-white shadow-sm'
                : 'border-emerald-200 bg-emerald-50/70 text-[#065F46] hover:bg-emerald-100'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {t.giTaggedOnly}
          </button>

          {/* Sort dropdown */}
          <div className="relative inline-flex items-center">
            <SlidersHorizontal className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="rounded-full border border-stone-200 bg-white py-1.5 pl-8 pr-7 text-xs font-semibold text-stone-700 hover:border-stone-300 focus:border-[#C2410C] focus:outline-none"
            >
              <option value="featured">{t.sortFeatured}</option>
              <option value="price-asc">{t.sortPriceAsc}</option>
              <option value="price-desc">{t.sortPriceDesc}</option>
              <option value="rating-desc">{t.sortRating}</option>
            </select>
          </div>

          <span className="text-xs font-semibold text-stone-500 tabular-nums px-1">
            {t.resultsCount(totalCount)}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold text-[#C2410C] hover:bg-orange-50 transition-colors"
            >
              <RotateCcw className="h-3 w-3" />
              {t.resetFilters}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
