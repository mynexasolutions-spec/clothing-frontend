import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid2x2, Grid3x3, LayoutGrid, SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import type { Product } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import {
  useProducts,
  useCategories,
  useSections,
  type DBCategory,
  type HomepageSection,
} from '../hooks/useProducts';
import { PageHeader } from '../components/PageHeader';
import { ProductGridSkeleton, ShopFiltersSkeleton } from '../components/ui/skeleton';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating';

interface ShopFiltersPanelProps {
  dbCategories?: DBCategory[];
  dbSections?: HomepageSection[];
  selectedCategory: string;
  selectedSection: string;
  selectedSizes: string[];
  selectedColors: string[];
  allSizes: string[];
  allColors: string[];
  activeProducts: Product[];
  maxPrice: number;
  priceRange: number;
  onCategoryChange: (slug: string) => void;
  onSectionChange: (slug: string) => void;
  onToggleSize: (size: string) => void;
  onToggleColor: (color: string) => void;
  onPriceRangeChange: (value: number) => void;
}

function ShopFiltersPanel({
  dbCategories,
  dbSections,
  selectedCategory,
  selectedSection,
  selectedSizes,
  selectedColors,
  allSizes,
  allColors,
  activeProducts,
  maxPrice,
  priceRange,
  onCategoryChange,
  onSectionChange,
  onToggleSize,
  onToggleColor,
  onPriceRangeChange,
}: ShopFiltersPanelProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
          Categories
        </h4>
        <div className="flex flex-col space-y-2 text-sm">
          <button
            type="button"
            onClick={() => onCategoryChange('all')}
            className={`text-left uppercase tracking-wider text-xs font-bold ${
              selectedCategory === 'all' ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
            }`}
          >
            All Products
          </button>

          {dbCategories?.map((parent) => (
            <div key={parent.id} className="space-y-1.5 pt-1">
              <button
                type="button"
                onClick={() => onCategoryChange(parent.slug)}
                className={`text-left uppercase tracking-wider text-xs font-extrabold block ${
                  selectedCategory === parent.slug
                    ? 'text-[#8b1a2a]'
                    : 'text-brand-charcoal/80 hover:text-[#8b1a2a]'
                }`}
              >
                {parent.name}
              </button>

              {parent.children && parent.children.length > 0 && (
                <div className="pl-3.5 space-y-1 border-l border-neutral-100 flex flex-col">
                  {parent.children.map((child) => (
                    <button
                      key={child.id}
                      type="button"
                      onClick={() => onCategoryChange(child.slug)}
                      className={`text-left text-xs py-0.5 tracking-wider transition-colors ${
                        selectedCategory === child.slug
                          ? 'text-[#8b1a2a] font-bold'
                          : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
                      }`}
                    >
                      {child.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
          Homepage Sections
        </h4>
        <div className="flex flex-col space-y-2 text-sm">
          <button
            type="button"
            onClick={() => onSectionChange('all')}
            className={`text-left uppercase tracking-wider text-xs font-bold ${
              selectedSection === 'all' ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
            }`}
          >
            All Sections
          </button>

          {dbSections?.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSectionChange(sec.slug)}
              className={`text-left uppercase tracking-wider text-xs font-bold ${
                selectedSection === sec.slug ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
              }`}
            >
              {sec.title}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
          Sizes
        </h4>
        <div className="flex flex-wrap gap-2 pt-1">
          {allSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => onToggleSize(size)}
              className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-colors ${
                selectedSizes.includes(size)
                  ? 'border-[#8b1a2a] bg-[#8b1a2a] text-white'
                  : 'border-brand-border text-brand-charcoal/60 hover:border-brand-charcoal hover:text-brand-charcoal bg-brand-card'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
          Colors
        </h4>
        <div className="flex flex-wrap gap-2 pt-1">
          {allColors.map((colorName) => {
            const colorObj = activeProducts
              .flatMap((p) => p.colors)
              .find((c) => c.name === colorName);
            const hex = colorObj?.hex || '#CCCCCC';
            const isSelected = selectedColors.includes(colorName);

            return (
              <button
                key={colorName}
                type="button"
                onClick={() => onToggleColor(colorName)}
                title={colorName}
                className={`w-6 h-6 rounded-full border border-neutral-300 transition-transform relative ${
                  isSelected ? 'scale-110 ring-2 ring-[#8b1a2a] ring-offset-2' : 'hover:scale-105'
                }`}
                style={{ backgroundColor: hex }}
              >
                {isSelected && (
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] text-white font-bold drop-shadow-md">
                    ✓
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
          Max Price
        </h4>
        <div className="space-y-2 pt-1">
          <input
            type="range"
            min="10"
            max={maxPrice}
            step="10"
            value={priceRange > maxPrice ? maxPrice : priceRange}
            onChange={(e) => onPriceRangeChange(Number(e.target.value))}
            className="w-full accent-[#8b1a2a] bg-brand-charcoal/10"
          />
          <div className="flex justify-between text-xs text-brand-text-muted font-medium">
            <span>﷼100</span>
            <span className="text-[#8b1a2a] font-bold">
              ﷼{(priceRange > maxPrice ? maxPrice : priceRange).toLocaleString('en-OM')}
            </span>
            <span>﷼{maxPrice.toLocaleString('en-OM')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchCategory = searchParams.get('category');
  const searchKeyword = searchParams.get('search');
  const searchSection = searchParams.get('section');

  const selectedCategory = searchCategory || 'all';
  const selectedSection = searchSection || 'all';
  const searchTerm = searchKeyword || '';

  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceCap, setPriceCap] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);

  const {
    data: dbProducts,
    isLoading: productsLoading,
    isError: productsError,
    isFetching: productsFetching,
  } = useProducts({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    search: searchTerm || undefined,
    section: selectedSection !== 'all' ? selectedSection : undefined,
    limit: 200,
  });

  const { data: dbCategories, isLoading: categoriesLoading } = useCategories();
  const { data: dbSections } = useSections();

  const activeProducts: Product[] = useMemo(() => dbProducts ?? [], [dbProducts]);

  const maxPrice = useMemo(
    () => (activeProducts.length > 0 ? Math.max(...activeProducts.map((p) => p.price)) : 1000),
    [activeProducts]
  );

  const priceRange = priceCap === null ? maxPrice : Math.min(priceCap, maxPrice);

  const allSizes = useMemo(
    () => Array.from(new Set(activeProducts.flatMap((p) => p.sizes))),
    [activeProducts]
  );

  const allColors = useMemo(
    () => Array.from(new Set(activeProducts.flatMap((p) => p.colors.map((c) => c.name)))),
    [activeProducts]
  );

  const setCategoryParam = (slug: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (slug === 'all') next.delete('category');
      else next.set('category', slug);
      return next;
    });
  };

  const setSectionParam = (slug: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (slug === 'all') next.delete('section');
      else next.set('section', slug);
      return next;
    });
  };

  const toggleSizeFilter = (size: string) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const toggleColorFilter = (color: string) => {
    setSelectedColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const resetFilters = () => {
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceCap(null);
    setSortBy('featured');
    setSearchParams({});
  };

  const filteredProducts = useMemo(() => {
    return activeProducts.filter((product) => {
      if (selectedCategory !== 'all') {
        const isDirectMatch = product.category === selectedCategory;
        const parentCat = dbCategories?.find((p) =>
          p.children?.some((child) => child.slug === product.category)
        );
        const isSubMatch = parentCat && parentCat.slug === selectedCategory;
        if (!isDirectMatch && !isSubMatch) return false;
      }
      if (selectedSizes.length > 0 && !product.sizes.some((size) => selectedSizes.includes(size))) {
        return false;
      }
      if (
        selectedColors.length > 0 &&
        !product.colors.some((color) => selectedColors.includes(color.name))
      ) {
        return false;
      }
      if (product.price > priceRange) return false;
      if (
        searchTerm.trim() &&
        !product.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
        !product.description.toLowerCase().includes(searchTerm.toLowerCase())
      ) {
        return false;
      }
      return true;
    });
  }, [
    activeProducts,
    selectedCategory,
    selectedSizes,
    selectedColors,
    priceRange,
    searchTerm,
    dbCategories,
  ]);

  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      if (sortBy === 'price-low') return a.price - b.price;
      if (sortBy === 'price-high') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return 0;
    });
  }, [filteredProducts, sortBy]);

  const getGridClass = () => {
    if (gridCols === 2) return 'grid-cols-2';
    if (gridCols === 4) return 'grid-cols-2 md:grid-cols-4';
    return 'grid-cols-2 md:grid-cols-3';
  };

  const isCatalogLoading = productsLoading || (productsFetching && !dbProducts);
  const filtersLoading = categoriesLoading && !dbCategories;

  const filterPanelProps: ShopFiltersPanelProps = {
    dbCategories,
    dbSections,
    selectedCategory,
    selectedSection,
    selectedSizes,
    selectedColors,
    allSizes,
    allColors,
    activeProducts,
    maxPrice,
    priceRange,
    onCategoryChange: setCategoryParam,
    onSectionChange: setSectionParam,
    onToggleSize: toggleSizeFilter,
    onToggleColor: toggleColorFilter,
    onPriceRangeChange: setPriceCap,
  };

  const shopToolbar = (
    <>
      <p className="text-xs tracking-wider text-brand-text-muted font-light w-full sm:w-auto">
        {isCatalogLoading ? 'Loading…' : `${sortedProducts.length} of ${activeProducts.length} designs`}
      </p>
      <button
        type="button"
        onClick={() => setIsFilterPanelOpen(true)}
        className="md:hidden flex items-center gap-2 border border-brand-border/60 hover:border-[#8b1a2a] px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-brand-charcoal hover:text-[#8b1a2a] transition-colors bg-white rounded-lg"
      >
        <SlidersHorizontal size={14} />
        Filters
        {selectedSizes.length + selectedColors.length > 0 &&
          ` (${selectedSizes.length + selectedColors.length})`}
      </button>
      {(selectedCategory !== 'all' ||
        selectedSection !== 'all' ||
        selectedSizes.length > 0 ||
        selectedColors.length > 0 ||
        searchTerm.trim()) && (
        <button
          type="button"
          onClick={resetFilters}
          className="text-[10px] text-[#8b1a2a] hover:text-brand-gold flex items-center gap-1 transition-colors uppercase font-bold"
        >
          Clear <X size={12} />
        </button>
      )}
      <div className="flex items-center gap-2">
        <ArrowUpDown size={14} className="text-brand-text-muted hidden sm:block" />
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortOption)}
          className="w-full sm:w-auto bg-white border border-brand-border/60 text-xs font-bold uppercase tracking-wider text-brand-charcoal px-3 py-2 focus:outline-none focus:border-[#8b1a2a] rounded-lg"
        >
          <option value="featured">Featured</option>
          <option value="price-low">Price: Low to High</option>
          <option value="price-high">Price: High to Low</option>
          <option value="rating">Top Rated</option>
        </select>
      </div>
      <div className="hidden md:flex items-center gap-1 border border-brand-border/60 p-1 bg-white rounded-lg">
        <button
          type="button"
          onClick={() => setGridCols(2)}
          className={`p-1.5 rounded transition-colors ${gridCols === 2 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="2 Columns"
        >
          <Grid2x2 size={16} />
        </button>
        <button
          type="button"
          onClick={() => setGridCols(3)}
          className={`p-1.5 rounded transition-colors ${gridCols === 3 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="3 Columns"
        >
          <Grid3x3 size={16} />
        </button>
        <button
          type="button"
          onClick={() => setGridCols(4)}
          className={`p-1.5 rounded transition-colors ${gridCols === 4 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="4 Columns"
        >
          <LayoutGrid size={16} />
        </button>
      </div>
    </>
  );

  const renderProductArea = () => {
    if (isCatalogLoading) {
      return <ProductGridSkeleton count={9} cols={getGridClass()} />;
    }

    if (productsError && activeProducts.length === 0) {
      return (
        <div className="py-24 text-center space-y-4">
          <h3 className="font-display text-xl font-extrabold text-brand-charcoal uppercase">
            Could Not Load Products
          </h3>
          <p className="text-sm text-brand-text-muted max-w-sm mx-auto">
            Please check that the backend is running, then refresh the page.
          </p>
        </div>
      );
    }

    if (sortedProducts.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="py-24 text-center space-y-6"
        >
          <h3 className="font-display text-2xl md:text-3xl font-extrabold text-brand-charcoal uppercase tracking-tight">
            No Garments Found
          </h3>
          <p className="text-sm text-brand-text-muted max-w-sm mx-auto font-light">
            We couldn&apos;t find any designs fitting those criteria. Reset the filters to start exploring again.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="bg-[#8b1a2a] text-white hover:bg-[#6b1420] px-7 py-3 text-[10px] uppercase tracking-widest font-bold rounded-full transition-all duration-300 shadow-md"
          >
            Reset Filters
          </button>
        </motion.div>
      );
    }

    return (
      <motion.div
        layout
        className={`grid gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12 transition-all duration-500 ${getGridClass()}`}
      >
        {sortedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </motion.div>
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 min-h-screen text-left font-display overflow-x-hidden">
      <PageHeader eyebrow="Studio Catalog" title="All Garments" trailing={shopToolbar} />

      <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
        <aside
          data-lenis-prevent
          className="hidden md:block w-56 lg:w-64 shrink-0 sticky top-32 max-h-[calc(100vh-8rem)] overflow-y-auto overscroll-contain pr-2 pb-4 select-none [scrollbar-gutter:stable]"
        >
          <div className="space-y-6 min-h-0">
          {filtersLoading ? <ShopFiltersSkeleton /> : <ShopFiltersPanel {...filterPanelProps} />}
          </div>
        </aside>

        <div className="flex-1 w-full">
          <AnimatePresence mode="popLayout">{renderProductArea()}</AnimatePresence>
        </div>
      </div>

      <AnimatePresence>
        {isFilterPanelOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterPanelOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              data-lenis-prevent
              className="relative w-80 bg-[#F3EFEA] h-full overflow-y-auto overscroll-contain p-6 shadow-2xl flex flex-col space-y-6 text-left"
            >
              <div className="flex items-center justify-between border-b border-brand-border/40 pb-4">
                <h3 className="font-display text-lg font-extrabold text-brand-charcoal uppercase tracking-tight">
                  Filters
                </h3>
                <button
                  type="button"
                  onClick={() => setIsFilterPanelOpen(false)}
                  className="text-brand-charcoal hover:text-[#8b1a2a]"
                >
                  <X size={20} />
                </button>
              </div>
              {filtersLoading ? <ShopFiltersSkeleton /> : <ShopFiltersPanel {...filterPanelProps} />}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
