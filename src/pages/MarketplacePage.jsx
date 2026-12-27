import React, { useMemo, useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { SearchX, RotateCcw, Sparkles, Flame, ShieldCheck, ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import HeroBanner from '../components/HeroBanner';
import FilterBar from '../components/FilterBar';
import ProductCard from '../components/ProductCard';
import ProductModal from '../components/ProductModal';

export default function MarketplacePage() {
  const {
    visibleProducts: products,
    searchQuery,
    selectedDistrict,
    selectedCategory,
    giOnly,
    setGiOnly,
    sortBy,
    resetFilters,
    t,
    language,
  } = useStore();

  const { productId } = useParams();
  const navigate = useNavigate();
  const [modalProduct, setModalProduct] = useState(null);

  // Sync deep-link /product/:productId route with ProductModal
  useEffect(() => {
    if (productId) {
      const found = products.find((p) => p.id === productId || p.slug === productId);
      setModalProduct(found || null);
    }
  }, [productId, products]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((p) => {
      if (selectedDistrict !== 'All Districts' && p.district !== selectedDistrict) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
      if (giOnly && !p.isGITagged) return false;
      if (q) {
        const haystack = [
          p.title?.en,
          p.title?.hi,
          p.title?.dog,
          p.description?.en,
          p.description?.hi,
          p.description?.dog,
          p.district,
          p.category,
          p.sellerName,
          ...(p.tags || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => Number(a.priceINR) - Number(b.priceINR));
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => Number(b.priceINR) - Number(a.priceINR));
    } else if (sortBy === 'rating-desc') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating) || b.reviewCount - a.reviewCount);
    } else {
      // Featured: keep seller-created items right at top so newly published listings shine immediately!
      sorted.sort((a, b) => {
        if (Boolean(b.isSellerCreated) !== Boolean(a.isSellerCreated)) {
          return b.isSellerCreated ? 1 : -1;
        }
        return Number(b.rating) - Number(a.rating);
      });
    }
    return sorted;
  }, [products, searchQuery, selectedDistrict, selectedCategory, giOnly, sortBy]);

  const handleOpenProduct = (product) => {
    setModalProduct(product);
    navigate(`/product/${product.id}`, { replace: false });
  };

  const handleCloseModal = () => {
    setModalProduct(null);
    if (productId) {
      navigate('/', { replace: true });
    }
  };

  const showSpotlights =
    selectedDistrict === 'All Districts' &&
    selectedCategory === 'All' &&
    !searchQuery.trim() &&
    !giOnly;

  const houseBrandProducts = useMemo(
    () => products.filter((p) => p.isHouseBrand || p.sellerSlug === 'tawikart-originals').slice(0, 4),
    [products]
  );

  const popularProducts = useMemo(
    () =>
      [...products]
        .filter((p) => p.isPopular || p.reviewCount >= 220)
        .sort((a, b) => b.reviewCount - a.reviewCount)
        .slice(0, 4),
    [products]
  );

  return (
    <main>
      <HeroBanner />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Curated Spotlights (Amazon Basics-style House Brand + Popular Picks) */}
        {showSpotlights && (
          <div className="mt-6 space-y-7">
            {houseBrandProducts.length > 0 && (
              <section className="rounded-3xl border border-stone-200/90 bg-gradient-to-br from-[#1C1917] via-[#292524] to-[#1C1917] p-4 sm:p-5 shadow-md">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-300/20 ring-1 ring-amber-300/40">
                      <Sparkles className="h-4 w-4 text-amber-300" />
                    </span>
                    <div>
                      <h2 className="text-base font-extrabold text-white">
                        {t.originalsHeading}
                      </h2>
                      <p className="text-[11px] text-stone-300">{t.originalsSub}</p>
                    </div>
                  </div>
                  <Link
                    to="/shop/tawikart-originals"
                    className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-3.5 py-1.5 text-xs font-extrabold text-[#1C1917] hover:bg-amber-200 transition-colors"
                  >
                    {t.viewAll}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {houseBrandProducts.map((product) => (
                    <ProductCard
                      key={`orig-${product.id}`}
                      product={product}
                      onOpenProduct={handleOpenProduct}
                    />
                  ))}
                </div>
              </section>
            )}

            {popularProducts.length > 0 && (
              <section>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4.5 w-4.5 text-[#C2410C]" />
                    <h2 className="text-lg font-extrabold text-[#1C1917]">
                      {t.popularHeading}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGiOnly(true);
                      const grid = document.getElementById('marketplace-grid');
                      if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-[#065F46] hover:bg-[#065F46] hover:text-white transition-colors"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t.giTaggedOnly} ({products.filter((p) => p.isGITagged).length})
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
                  {popularProducts.map((product) => (
                    <ProductCard
                      key={`pop-${product.id}`}
                      product={product}
                      onOpenProduct={handleOpenProduct}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        <FilterBar totalCount={filteredProducts.length} />

        {/* Active context chip */}
        {(selectedDistrict !== 'All Districts' || searchQuery.trim()) && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-stone-600">
            {selectedDistrict !== 'All Districts' && (
              <span className="rounded-full bg-orange-50 px-3 py-1 font-semibold text-[#C2410C] ring-1 ring-orange-200">
                {selectedDistrict}
              </span>
            )}
            {searchQuery.trim() && (
              <span className="rounded-full bg-stone-100 px-3 py-1 font-semibold text-stone-700">
                “{searchQuery.trim()}”
              </span>
            )}
            {giOnly && (
              <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-[#065F46] ring-1 ring-emerald-200">
                {t.giBadge}
              </span>
            )}
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div className="my-12 flex flex-col items-center justify-center rounded-3xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-[#C2410C]">
              <SearchX className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-extrabold text-[#1C1917]">{t.noProductsTitle}</h2>
            <p className="mt-1 max-w-sm text-sm text-stone-500">{t.noProductsSubtitle}</p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#C2410C] px-5 py-2 text-xs font-bold text-white hover:bg-[#9A3412] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetFilters}
            </button>
          </div>
        ) : (
          <div
            className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5"
            aria-label={`Catalog in ${language}`}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenProduct={handleOpenProduct}
              />
            ))}
          </div>
        )}
      </div>

      <ProductModal product={modalProduct} onClose={handleCloseModal} />
    </main>
  );
}
