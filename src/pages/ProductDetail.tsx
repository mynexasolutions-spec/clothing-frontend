import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Plus, Minus, ChevronDown, ShieldCheck, RefreshCw, Truck, Star } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { useProduct, useProducts } from '../hooks/useProducts';
import { useProductReviews } from '../hooks/useReviews';
import { CustomerReviewsCarousel, resolveReviewItems } from '../components/product/ProductReviews';
import { ProductDetailSkeleton, Skeleton } from '../components/ui/skeleton';
import { formatINR } from '../lib/formatCurrency';
import { useToast } from '../hooks/useToast';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const { showToast } = useToast();
  const { data: product, isLoading, isError } = useProduct(id);
  const { data: apiReviews, isLoading: reviewsLoading } = useProductReviews(id);
  const { data: allProducts } = useProducts({ limit: 200 });

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [colorError, setColorError] = useState(false);
  const [activeAccordion, setActiveAccordion] = useState<'desc' | 'care' | 'shipping' | null>('desc');

  const reviewItems = useMemo(() => resolveReviewItems(apiReviews), [apiReviews]);

  const avgRating = useMemo(() => {
    if (reviewItems.length === 0) return product?.rating ?? 4.8;
    const sum = reviewItems.reduce((s, r) => s + r.stars, 0);
    return Math.round((sum / reviewItems.length) * 10) / 10;
  }, [reviewItems, product?.rating]);

  const recommendations = useMemo(() => {
    if (!product) return [];
    const others = (allProducts ?? []).filter((p) => p.id !== product.id);
    const sameCategory = others.filter((p) => p.category === product.category);
    const pool = sameCategory.length >= 2 ? sameCategory : others;
    return pool.slice(0, 4);
  }, [allProducts, product]);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedSize('');
      setSelectedColor(null);
      setQuantity(1);
      setSizeError(false);
      setColorError(false);
      window.scrollTo(0, 0);
    }
  }, [product]);

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (isError || !product) {
    return (
      <div className="py-16 text-center space-y-4 max-w-md mx-auto px-4 min-h-[50vh] flex flex-col justify-center font-display">
        <h2 className="font-display text-xl sm:text-2xl text-brand-charcoal font-extrabold uppercase">
          Product Not Found
        </h2>
        <p className="text-sm text-brand-text-muted">This item is not in our catalog right now.</p>
        <Link
          to="/shop"
          className="inline-block bg-[#8b1a2a] text-white hover:bg-[#6b1420] px-6 py-2.5 text-xs tracking-widest uppercase font-bold rounded-full"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isFavorite = isInWishlist(product.id);
  const displaySizes = product.sizes?.length > 0 ? product.sizes : ['S', 'M', 'L'];
  const mrp = product.mrp && product.mrp > product.price ? product.mrp : null;

  const handleAddToCart = () => {
    const missingSize = !selectedSize;
    const missingColor = !selectedColor;

    if (missingSize || missingColor) {
      setSizeError(missingSize);
      setColorError(missingColor);
      if (missingSize && missingColor) {
        showToast('Please select a size and colour before adding to cart.', 'error');
      } else if (missingSize) {
        showToast('Please select a size before adding to cart.', 'error');
      } else {
        showToast('Please select a colour before adding to cart.', 'error');
      }
      document.getElementById('size-selector')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setSizeError(false);
    setColorError(false);
    addToCart(product, quantity, selectedSize, selectedColor, { mode: 'set' });
    showToast('Added to your basket.', 'success');
  };

  const toggleAccordion = (section: 'desc' | 'care' | 'shipping') => {
    setActiveAccordion((prev) => (prev === section ? null : section));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-6 sm:space-y-8 text-left font-display min-w-0 bg-brand-cream">
      {/* Product hero — centered, stacks on mobile */}
      <section className="w-full flex justify-center min-w-0">
        <div className="w-full max-w-5xl mx-auto min-w-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 lg:gap-10 items-start">
            <div className="flex flex-col gap-2 w-full max-w-[280px] sm:max-w-[320px] mx-auto md:mx-0 min-w-0">
          <div className="rounded-xl overflow-hidden border border-brand-border/30 bg-white shadow-sm">
            <ImagePlaceholder
              aspectRatio="aspect-[4/5]"
              className="max-h-[min(50vh,340px)] sm:max-h-[380px] md:max-h-[400px]"
              src={product.images[activeImageIdx]}
              alt={product.name}
              clean
              loading="eager"
              fetchPriority="high"
              imageWidth={480}
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-0.5 snap-x justify-center">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`w-14 sm:w-[4.5rem] aspect-[4/5] shrink-0 snap-start rounded-md overflow-hidden border-2 transition-all ${
                  activeImageIdx === idx ? 'border-[#d4af37]' : 'border-transparent opacity-60'
                }`}
              >
                <ImagePlaceholder aspectRatio="aspect-[4/5]" src={img} alt="" clean imageWidth={120} />
              </button>
            ))}
          </div>
        </div>

            <div className="flex flex-col space-y-4 w-full min-w-0 max-w-xl mx-auto md:mx-0 md:max-w-none">
          <div className="min-w-0">
            <span className="text-xs sm:text-sm uppercase tracking-[0.2em] text-[#d4af37] font-bold">
              {product.category}
            </span>
            <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-brand-charcoal mt-1.5 uppercase leading-snug break-words">
              {product.name}
            </h1>
            <div className="flex flex-wrap items-baseline gap-2 mt-2">
              <span className="font-display text-xl sm:text-2xl text-[#8b1a2a] font-black">
                {formatINR(product.price)}
              </span>
              {mrp && (
                <span className="text-sm text-neutral-400 line-through font-medium">
                  {formatINR(mrp)}
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 mt-2 text-sm sm:text-base text-brand-text-muted">
              <div className="flex gap-0.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < Math.round(avgRating) ? 'fill-[#d4af37] text-[#d4af37]' : 'text-neutral-200'}
                  />
                ))}
              </div>
              <span className="font-bold text-brand-charcoal">{avgRating}</span>
              <span>·</span>
              <span>{reviewItems.length} reviews</span>
            </div>
            <p className="text-base sm:text-lg text-brand-text-muted leading-relaxed mt-3">
              {product.description}
            </p>
          </div>

          <div className="space-y-4 border-t border-brand-border/30 pt-4">
            <div className="space-y-2">
              <span className="text-xs sm:text-sm tracking-[0.15em] uppercase font-bold text-[#d4af37]">
                Color · {selectedColor?.name ?? 'Select'}
              </span>
              <div className={`flex flex-wrap gap-2.5 ${colorError ? 'ring-2 ring-red-300 rounded-lg p-1' : ''}`}>
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      setColorError(false);
                    }}
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 p-0.5 ${
                      selectedColor?.name === color.name ? 'border-[#d4af37] scale-105' : 'border-brand-border'
                    }`}
                    title={color.name}
                  >
                    <span className="block w-full h-full rounded-full" style={{ backgroundColor: color.hex }} />
                  </button>
                ))}
              </div>
              {colorError && <p className="text-red-600 text-sm font-medium">Select a colour first</p>}
            </div>

            <div id="size-selector" className="space-y-2 scroll-mt-24 md:scroll-mt-20">
              <span className="text-xs sm:text-sm tracking-[0.15em] uppercase font-bold text-[#d4af37]">
                Size {selectedSize ? `· ${selectedSize}` : ''}
              </span>
              <div className="flex flex-wrap gap-2">
                {displaySizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(false);
                    }}
                    className={`min-w-11 min-h-11 px-2.5 rounded-lg border text-sm font-bold ${
                      selectedSize === size
                        ? 'border-[#8b1a2a] bg-[#8b1a2a] text-white'
                        : 'border-brand-border bg-white hover:border-[#8b1a2a]/50'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && <p className="text-red-600 text-sm font-medium">Select a size first</p>}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] sm:text-xs uppercase font-bold text-[#d4af37]">Qty</span>
              <div className="flex items-center border border-brand-border/60 rounded-lg bg-white w-28">
                <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-2.5 py-2">
                  <Minus size={14} />
                </button>
                <span className="flex-1 text-center text-sm font-bold">{quantity}</span>
                <button type="button" onClick={() => setQuantity((q) => q + 1)} className="px-2.5 py-2">
                  <Plus size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* In-page mobile CTA — always visible above fold / scroll */}
          <div className="flex md:hidden gap-2 pt-1">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 min-h-12 bg-[#8b1a2a] text-white hover:bg-[#6b1420] py-3.5 text-sm font-bold uppercase tracking-wider rounded-full shadow-md active:scale-[0.98] transition-transform"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="shrink-0 min-h-12 min-w-12 flex items-center justify-center border-2 border-brand-border rounded-full"
              aria-label="Wishlist"
            >
              <Heart size={20} className={isFavorite ? 'fill-[#d4af37] text-[#d4af37]' : ''} />
            </button>
          </div>

          <div className="hidden md:flex gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 bg-[#8b1a2a] text-white hover:bg-[#6b1420] py-3.5 text-sm font-bold uppercase tracking-widest rounded-full shadow-md"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="border-2 border-brand-border rounded-full px-5 hover:border-[#d4af37] transition-colors"
              aria-label="Wishlist"
            >
              <Heart size={20} className={isFavorite ? 'fill-[#d4af37] text-[#d4af37]' : ''} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[10px] sm:text-xs font-semibold text-brand-charcoal pt-3 border-t border-brand-border/30">
            <div className="flex flex-col items-center gap-1 text-center px-0.5 min-w-0">
              <Truck size={16} className="text-[#d4af37] shrink-0" />
              <span className="leading-tight">Free ﷼999+</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center px-0.5 min-w-0">
              <RefreshCw size={16} className="text-[#d4af37] shrink-0" />
              <span className="leading-tight">Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1 text-center px-0.5 min-w-0">
              <ShieldCheck size={16} className="text-[#d4af37] shrink-0" />
              <span className="leading-tight">Secure</span>
            </div>
          </div>
            </div>
          </div>
        </div>
      </section>

      {/* Product details — compact, responsive */}
      <section className="w-full min-w-0 rounded-xl border border-brand-border/30 bg-white p-4 sm:p-5">
        <h2 className="font-display font-extrabold text-lg sm:text-xl text-brand-charcoal uppercase tracking-tight">
          Product Details
        </h2>
        <div className="w-10 h-0.5 bg-[#8b1a2a] mt-2 mb-4" />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 text-xs sm:text-sm mb-4 min-w-0">
          {product.sku && (
            <div>
              <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">SKU</p>
              <p className="font-mono font-semibold mt-0.5">{product.sku}</p>
            </div>
          )}
          <div>
            <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Category</p>
            <p className="capitalize font-semibold mt-0.5">{product.category}</p>
          </div>
          {product.stock !== undefined && (
            <div>
              <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Stock</p>
              <p className={`font-semibold mt-0.5 ${product.stock > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                {product.stock > 0 ? product.stock : 'Out'}
              </p>
            </div>
          )}
          <div>
            <p className="text-[9px] uppercase tracking-widest text-neutral-400 font-bold">Sizes</p>
            <p className="font-semibold mt-0.5">{displaySizes.join(', ')}</p>
          </div>
        </div>

        <ul className="text-sm sm:text-base text-brand-text-muted space-y-1.5 mb-3">
          {product.details.filter(Boolean).map((detail, idx) => (
            <li key={idx} className="flex gap-1.5">
              <span className="text-[#d4af37]">✦</span>
              {detail}
            </li>
          ))}
        </ul>

        <div className="space-y-2 border-t border-neutral-100 pt-3">
          {(['desc', 'care', 'shipping'] as const).map((key) => (
            <div key={key}>
              <button
                type="button"
                onClick={() => toggleAccordion(key)}
                className="w-full flex justify-between text-[10px] uppercase tracking-widest font-bold text-brand-charcoal"
              >
                <span>
                  {key === 'desc' ? 'Description' : key === 'care' ? 'Care' : 'Shipping'}
                </span>
                <ChevronDown
                  size={12}
                  className={activeAccordion === key ? 'rotate-180 text-[#d4af37]' : ''}
                />
              </button>
              <AnimatePresence initial={false}>
                {activeAccordion === key && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="text-xs text-brand-text-muted mt-1.5 overflow-hidden"
                  >
                    {key === 'desc'
                      ? product.description
                      : key === 'care'
                        ? 'Hand wash cold; air dry flat.'
                        : 'Free shipping over ﷼999. 3–5 day delivery. 7-day returns.'}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>

      {/* Customer reviews — auto-scroll + manual */}
      <section className="py-3 sm:py-4 min-w-0 overflow-hidden">
        <div className="text-center mb-4 sm:mb-5">
          <span className="text-[10px] sm:text-xs tracking-[0.25em] uppercase text-[#8b1a2a] font-bold">Feedback</span>
          <h2 className="font-display font-extrabold text-xl sm:text-2xl text-brand-charcoal mt-1 uppercase">
            Customer Reviews
          </h2>
          <div className="w-10 h-0.5 bg-[#8b1a2a] mx-auto mt-2" />
        </div>
        {reviewsLoading ? (
          <div className="flex gap-3 overflow-hidden px-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-[280px] shrink-0 rounded-xl" />
            ))}
          </div>
        ) : (
          <CustomerReviewsCarousel items={reviewItems} />
        )}
      </section>

      {/* You May Also Like */}
      <section className="border-t border-brand-border/30 pt-6 sm:pt-8 min-w-0">
        <div className="text-center mb-4 sm:mb-6">
          <span className="text-xs tracking-[0.25em] uppercase text-[#8b1a2a] font-bold">
            Discover More
          </span>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-brand-charcoal mt-1.5 uppercase tracking-tight">
            You May Also Like
          </h2>
          <div className="w-10 h-0.5 bg-[#8b1a2a] mx-auto mt-2" />
        </div>
        {recommendations.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 max-w-6xl mx-auto min-w-0">
            {recommendations.map((rec) => (
              <ProductCard key={rec.id} product={rec} />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-brand-text-muted">
            More styles coming soon.{' '}
            <Link to="/shop" className="text-[#8b1a2a] font-bold uppercase tracking-wide hover:underline">
              Browse Shop
            </Link>
          </p>
        )}
      </section>
    </div>
  );
};
