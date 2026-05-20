import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Grid2x2, Grid3x3, LayoutGrid, SlidersHorizontal, X, ArrowUpDown } from 'lucide-react';
import type { Product } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { motion, AnimatePresence } from 'framer-motion';
import { useProducts, useCategories, useSections } from '../hooks/useProducts';
import { PageHeader } from '../components/PageHeader';

type SortOption = 'featured' | 'price-low' | 'price-high' | 'rating';

export const Shop: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const searchCategory = searchParams.get('category');
  const searchKeyword = searchParams.get('search');
  const searchSection = searchParams.get('section');

  // Filter States
  const [selectedCategory, setSelectedCategory] = useState<string>(searchCategory || 'all');
  const [selectedSection, setSelectedSection] = useState<string>(searchSection || 'all');
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<number>(10000);
  const [searchQuery, setSearchQuery] = useState<string>(searchKeyword || '');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);

  // Grid Configuration: 2, 3, or 4 columns
  const [gridCols, setGridCols] = useState<2 | 3 | 4>(3);

  // React Query data fetching
  const { data: dbProducts } = useProducts({
    category: selectedCategory !== 'all' ? selectedCategory : undefined,
    search: searchQuery || undefined,
    section: selectedSection !== 'all' ? selectedSection : undefined,
    limit: 100, // Fetch up to 100 products for full catalog view and filterability
  });
  const { data: dbCategories } = useCategories();
  const { data: dbSections } = useSections();

  // Only use real DB products — no mock data fallback
  const activeProducts: Product[] = dbProducts ?? [];

  // Calculate dynamic maximum price for range filter
  const maxPrice = activeProducts.length > 0 ? Math.max(...activeProducts.map((p) => p.price)) : 1000;

  // Set initial price range to maximum price when products are loaded
  useEffect(() => {
    if (activeProducts.length > 0) {
      setPriceRange(Math.max(...activeProducts.map((p) => p.price)));
    }
  }, [activeProducts]);

  // Sync category, section & search from URL parameters
  useEffect(() => {
    if (searchCategory) {
      setSelectedCategory(searchCategory);
    } else {
      setSelectedCategory('all');
    }
  }, [searchCategory]);

  useEffect(() => {
    if (searchSection) {
      setSelectedSection(searchSection);
    } else {
      setSelectedSection('all');
    }
  }, [searchSection]);

  useEffect(() => {
    if (searchKeyword) {
      setSearchQuery(searchKeyword);
    }
  }, [searchKeyword]);

  // Extract unique sizing and coloring options for filters dynamically
  const allSizes = Array.from(new Set(activeProducts.flatMap((p) => p.sizes)));
  const allColors = Array.from(
    new Set(activeProducts.flatMap((p) => p.colors.map((c) => c.name)))
  );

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
    setSelectedCategory('all');
    setSelectedSection('all');
    setSelectedSizes([]);
    setSelectedColors([]);
    setPriceRange(maxPrice);
    setSearchQuery('');
    setSortBy('featured');
    setSearchParams({});
  };

  // Filtering Logic
  const filteredProducts = activeProducts.filter((product) => {
    // 1. Category Filter
    if (selectedCategory !== 'all') {
      const isDirectMatch = product.category === selectedCategory;
      // Check if product's category is a subcategory of the selectedCategory
      const parentCat = dbCategories?.find((p) =>
        p.children?.some((child) => child.slug === product.category)
      );
      const isSubMatch = parentCat && parentCat.slug === selectedCategory;
      
      if (!isDirectMatch && !isSubMatch) {
        return false;
      }
    }
    // 2. Sizes Filter
    if (selectedSizes.length > 0 && !product.sizes.some((size) => selectedSizes.includes(size))) {
      return false;
    }
    // 3. Colors Filter
    if (
      selectedColors.length > 0 &&
      !product.colors.some((color) => selectedColors.includes(color.name))
    ) {
      return false;
    }
    // 4. Price Filter
    if (product.price > priceRange) {
      return false;
    }
    // 5. Search Bar Query
    if (
      searchQuery.trim() &&
      !product.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !product.description.toLowerCase().includes(searchQuery.toLowerCase())
    ) {
      return false;
    }

    return true;
  });

  // Sorting Logic
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0; // 'featured' keeps original order
  });

  const getGridClass = () => {
    if (gridCols === 2) return 'grid-cols-2';
    if (gridCols === 4) return 'grid-cols-2 md:grid-cols-4';
    return 'grid-cols-2 md:grid-cols-3'; // Default 3 cols
  };

  const FiltersContent: React.FC = () => {
    return (
      <div className="space-y-6">
        {/* Categories Section */}
        <div className="space-y-4">
          <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
            Categories
          </h4>
          <div className="flex flex-col space-y-2 text-sm">
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  next.delete('category');
                  return next;
                });
              }}
              className={`text-left uppercase tracking-wider text-xs font-bold ${
                selectedCategory === 'all' ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
              }`}
            >
              All Products
            </button>

            {dbCategories?.map((parent) => (
              <div key={parent.id} className="space-y-1.5 pt-1">
                <button
                  onClick={() => {
                    setSelectedCategory(parent.slug);
                    setSearchParams((prev) => {
                      const next = new URLSearchParams(prev);
                      next.set('category', parent.slug);
                      return next;
                    });
                  }}
                  className={`text-left uppercase tracking-wider text-xs font-extrabold block ${
                    selectedCategory === parent.slug ? 'text-[#8b1a2a]' : 'text-brand-charcoal/80 hover:text-[#8b1a2a]'
                  }`}
                >
                  {parent.name}
                </button>

                {parent.children && parent.children.length > 0 && (
                  <div className="pl-3.5 space-y-1 border-l border-neutral-100 flex flex-col">
                    {parent.children.map((child) => (
                      <button
                        key={child.id}
                        onClick={() => {
                          setSelectedCategory(child.slug);
                          setSearchParams((prev) => {
                            const next = new URLSearchParams(prev);
                            next.set('category', child.slug);
                            return next;
                          });
                        }}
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

        {/* Homepage Sections Filter */}
        <div className="space-y-4">
          <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
            Homepage Sections
          </h4>
          <div className="flex flex-col space-y-2 text-sm">
            <button
              onClick={() => {
                setSelectedSection('all');
                setSearchParams((prev) => {
                  const next = new URLSearchParams(prev);
                  next.delete('section');
                  return next;
                });
              }}
              className={`text-left uppercase tracking-wider text-xs font-bold ${
                selectedSection === 'all' ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
              }`}
            >
              All Sections
            </button>

            {dbSections?.map((sec: any) => (
              <button
                key={sec.id}
                onClick={() => {
                  setSelectedSection(sec.slug);
                  setSearchParams((prev) => {
                    const next = new URLSearchParams(prev);
                    next.set('section', sec.slug);
                    return next;
                  });
                }}
                className={`text-left uppercase tracking-wider text-xs font-bold ${
                  selectedSection === sec.slug ? 'text-[#8b1a2a]' : 'text-brand-charcoal/60 hover:text-[#8b1a2a]'
                }`}
              >
                {sec.title}
              </button>
            ))}
          </div>
        </div>

        {/* Sizes Filter */}
        <div className="space-y-4">
          <h4 className="font-display text-[10px] uppercase tracking-[0.3em] text-[#8b1a2a] font-bold border-b border-brand-border/40 pb-2">
            Sizes
          </h4>
          <div className="flex flex-wrap gap-2 pt-1">
            {allSizes.map((size) => (
              <button
                key={size}
                onClick={() => toggleSizeFilter(size)}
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

        {/* Colors Filter */}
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
                  onClick={() => toggleColorFilter(colorName)}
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

        {/* Price Filter */}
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
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full accent-[#8b1a2a] bg-brand-charcoal/10"
            />
            <div className="flex justify-between text-xs text-brand-text-muted font-medium">
              <span>₹100</span>
              <span className="text-[#8b1a2a] font-bold">
                ₹{(priceRange > maxPrice ? maxPrice : priceRange).toLocaleString('en-IN')}
              </span>
              <span>₹{maxPrice.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const shopToolbar = (
    <>
      <p className="text-xs tracking-wider text-brand-text-muted font-light w-full sm:w-auto">
        {sortedProducts.length} of {activeProducts.length} designs
      </p>
      <button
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
        searchQuery.trim()) && (
        <button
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
          onClick={() => setGridCols(2)}
          className={`p-1.5 rounded transition-colors ${gridCols === 2 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="2 Columns"
        >
          <Grid2x2 size={16} />
        </button>
        <button
          onClick={() => setGridCols(3)}
          className={`p-1.5 rounded transition-colors ${gridCols === 3 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="3 Columns"
        >
          <Grid3x3 size={16} />
        </button>
        <button
          onClick={() => setGridCols(4)}
          className={`p-1.5 rounded transition-colors ${gridCols === 4 ? 'text-[#8b1a2a] bg-brand-cream' : 'text-brand-text-muted hover:text-brand-charcoal'}`}
          aria-label="4 Columns"
        >
          <LayoutGrid size={16} />
        </button>
      </div>
    </>
  );

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 min-h-screen text-left font-display overflow-x-hidden">
      <PageHeader eyebrow="Studio Catalog" title="All Garments" trailing={shopToolbar} />

      {/* Sidebar + product grid — starts immediately below header */}
      <div className="flex flex-col md:flex-row gap-6 md:gap-8 items-start">
        {/* Left Desktop Sidebar Filter (sticky) */}
        <aside className="hidden md:block w-56 lg:w-64 shrink-0 space-y-6 sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto pr-2 select-none">
          <FiltersContent />
        </aside>

        {/* Right Content Area (Product Grid) */}
        <div className="flex-1 w-full">
          <AnimatePresence mode="popLayout">
            {sortedProducts.length === 0 ? (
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
                  We couldn't find any designs fitting those criteria. Reset the filters to start exploring again.
                </p>
                <button
                  onClick={resetFilters}
                  className="bg-[#8b1a2a] text-white hover:bg-[#6b1420] px-7 py-3 text-[10px] uppercase tracking-widest font-bold rounded-full transition-all duration-300 shadow-md"
                >
                  Reset Filters
                </button>
              </motion.div>
            ) : (
              <motion.div
                layout
                className={`grid gap-x-4 sm:gap-x-6 gap-y-8 sm:gap-y-12 transition-all duration-500 ${getGridClass()}`}
              >
                {sortedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      <AnimatePresence>
        {isFilterPanelOpen && (
          <div className="fixed inset-0 z-50 md:hidden flex justify-end">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsFilterPanelOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />
            {/* Drawer Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="relative w-80 bg-[#F3EFEA] h-full overflow-y-auto p-6 shadow-2xl flex flex-col space-y-6 text-left"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-brand-border/40 pb-4">
                <h3 className="font-display text-lg font-extrabold text-brand-charcoal uppercase tracking-tight">
                  Filters
                </h3>
                <button onClick={() => setIsFilterPanelOpen(false)} className="text-brand-charcoal hover:text-[#8b1a2a]">
                  <X size={20} />
                </button>
              </div>
              {/* Filters Content */}
              <FiltersContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
