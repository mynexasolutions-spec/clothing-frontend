import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Plus, Minus, ChevronDown, ShieldCheck, RefreshCw, Truck, Loader2 } from 'lucide-react';
import { ProductCard } from '../components/ProductCard';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlaceholder } from '../components/ImagePlaceholder';
import { useProduct, useProducts } from '../hooks/useProducts';

export const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { addToCart, toggleWishlist, isInWishlist } = useShop();
  const { data: product, isLoading, isError } = useProduct(id);
  const { data: allProducts } = useProducts({ limit: 20 });

  // States
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [selectedColor, setSelectedColor] = useState<{ name: string; hex: string } | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);

  // Accordion active state
  const [activeAccordion, setActiveAccordion] = useState<'desc' | 'care' | 'shipping' | null>('desc');

  // Sync state when product change
  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedSize('');
      setSelectedColor(product.colors[0]);
      setQuantity(1);
      setSizeError(false);
      window.scrollTo(0, 0);
    }
  }, [product]);

  if (isLoading) {
    return (
      <div className="py-24 flex items-center justify-center text-brand-text-muted gap-2">
        <Loader2 className="animate-spin" size={20} />
        Loading product...
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="py-24 text-center space-y-6 max-w-md mx-auto px-4 min-h-[60vh] flex flex-col justify-center">
        <h2 className="font-serif text-3xl text-brand-charcoal font-light">Design Silhouette Not Found</h2>
        <p className="text-sm text-brand-text-muted">
          This particular garment silhouette is not part of our current portfolio.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal px-6 py-3 text-xs tracking-widest uppercase font-bold transition-all duration-300"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  const isFavorite = isInWishlist(product.id);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setSizeError(true);
      document.getElementById('size-selector')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (selectedColor) {
      addToCart(product, quantity, selectedSize, selectedColor);
    }
  };

  const displaySizes = product.sizes?.length > 0 ? product.sizes : ['S', 'M', 'L'];

  const recommendations = (allProducts || []).filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const toggleAccordion = (section: 'desc' | 'care' | 'shipping') => {
    setActiveAccordion((prev) => (prev === section ? null : section));
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 space-y-12 md:space-y-20 text-left font-display overflow-x-hidden">
      {/* Product presentation */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12">
        {/* Left Side: Images Gallery */}
        <div className="lg:col-span-7 flex flex-col gap-3 sm:gap-4">
          {/* Active Big Image Placeholder */}
          <div className="flex-grow aspect-[3/4] bg-brand-cream border border-brand-border/40 overflow-hidden relative">
            <ImagePlaceholder
              aspectRatio="aspect-[3/4]"
              src={product.images[activeImageIdx]}
              alt={product.name}
              label={product.name}
              subLabel={`View ${activeImageIdx + 1}`}
            />
          </div>

          {/* Thumbnails — horizontal scroll on mobile */}
          <div className="flex flex-row gap-2 sm:gap-3 overflow-x-auto pb-1 snap-x snap-mandatory [-webkit-overflow-scrolling:touch]">
            {product.images.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIdx(idx)}
                className={`w-16 sm:w-20 aspect-[3/4] flex-shrink-0 snap-start bg-brand-card border transition-all duration-300 overflow-hidden ${
                  activeImageIdx === idx ? 'border-brand-gold' : 'border-brand-border/60 opacity-60 hover:opacity-100'
                }`}
              >
                <div className="w-full h-full pointer-events-none flex items-center justify-center">
                  <ImagePlaceholder
                    aspectRatio="aspect-[3/4]"
                    src={product.images[idx]}
                    alt={`${product.name} view ${idx + 1}`}
                    label={`View ${idx + 1}`}
                    subLabel=""
                    clean
                  />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Configuration Options */}
        <div className="lg:col-span-5 flex flex-col justify-start space-y-8 pb-28 md:pb-0">
          <div>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 sm:gap-4">
              <div className="min-w-0">
                <span className="text-[10px] uppercase tracking-widest text-brand-text-muted font-medium">
                  {product.category}
                </span>
                <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold text-brand-charcoal mt-1 tracking-tight uppercase leading-tight break-words">
                  {product.name}
                </h1>
              </div>
              <span className="font-display text-xl sm:text-2xl text-[#8b1a2a] font-black shrink-0">
                ₹{Number(product.price).toLocaleString('en-IN')}
              </span>
            </div>

            {/* Ratings summary */}
            <div className="flex items-center space-x-2 mt-3 text-xs text-brand-text-muted">
              <span>★ {product.rating}</span>
              <span>•</span>
              <span>{product.reviews} Editorial Reviews</span>
            </div>

            <p className="text-sm text-brand-text-muted leading-relaxed font-light mt-6">
              {product.description}
            </p>
          </div>

          {/* Configuration Forms */}
          <div className="space-y-6 border-t border-brand-border/40 pt-6">
            {/* Color Selectors */}
            <div className="space-y-3">
              <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-brand-gold">
                Color: {selectedColor?.name}
              </span>
              <div className="flex gap-3">
                {product.colors.map((color) => (
                  <button
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border flex items-center justify-center p-0.5 transition-all duration-300 ${
                      selectedColor?.name === color.name ? 'border-brand-gold scale-105 shadow-sm' : 'border-brand-border hover:border-brand-charcoal'
                    }`}
                    title={color.name}
                  >
                    <span
                      className="w-full h-full rounded-full"
                      style={{ backgroundColor: color.hex }}
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selectors — always visible, large touch targets on mobile */}
            <div id="size-selector" className="space-y-3 scroll-mt-24">
              <div className="flex justify-between items-center">
                <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-brand-gold">
                  Select Size {selectedSize ? `· ${selectedSize}` : ''}
                </span>
                <a href="#" className="text-[10px] tracking-wider text-brand-text-muted hover:text-brand-gold transition-colors uppercase underline">
                  Sizing Chart
                </a>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {displaySizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => {
                      setSelectedSize(size);
                      setSizeError(false);
                    }}
                    className={`min-w-[3rem] min-h-[3rem] px-3 rounded-lg border text-sm font-bold flex items-center justify-center transition-colors duration-300 touch-manipulation ${
                      selectedSize === size
                        ? 'border-[#8b1a2a] bg-[#8b1a2a] text-white shadow-md'
                        : 'border-brand-border text-brand-charcoal bg-white active:bg-brand-cream'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
              {sizeError && (
                <p className="text-red-500 text-xs tracking-wider font-medium">
                  Please select a size to proceed.
                </p>
              )}
            </div>

            {/* Quantity Selector */}
            <div className="space-y-3">
              <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-brand-gold">
                Quantity
              </span>
              <div className="flex items-center border border-brand-border/60 rounded-none bg-brand-card w-28">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-brand-charcoal/60 hover:text-brand-charcoal transition-colors"
                  aria-label="Decrease quantity"
                >
                  <Minus size={12} />
                </button>
                <span className="flex-grow text-center text-xs font-semibold text-brand-charcoal">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  className="px-3 py-2 text-brand-charcoal/60 hover:text-brand-charcoal transition-colors"
                  aria-label="Increase quantity"
                >
                  <Plus size={12} />
                </button>
              </div>
            </div>
          </div>

          {/* Action Triggers — desktop */}
          <div className="hidden md:flex gap-4 pt-4 border-t border-brand-border/40">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-grow bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal transition-colors duration-300 py-4 font-bold tracking-widest text-xs uppercase shadow-md"
            >
              Add to Cart
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className="border border-brand-border hover:border-brand-gold hover:text-brand-gold text-brand-charcoal px-4 transition-colors duration-300 flex items-center justify-center"
              aria-label="Toggle Wishlist"
            >
              <Heart size={18} className={isFavorite ? 'fill-brand-gold text-brand-gold' : ''} />
            </button>
          </div>

          {/* Accordion Panels */}
          <div className="border-t border-brand-border/40 pt-6 space-y-4">
            {/* Description Accordion */}
            <div className="border-b border-brand-border/40 pb-4">
              <button
                onClick={() => toggleAccordion('desc')}
                className="w-full flex justify-between items-center text-xs uppercase tracking-widest text-brand-charcoal hover:text-brand-gold transition-colors font-semibold"
              >
                <span>Details & Specifications</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${activeAccordion === 'desc' ? 'rotate-180 text-brand-gold' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {activeAccordion === 'desc' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <ul className="mt-3 pl-4 list-disc text-xs text-brand-text-muted space-y-1.5 leading-relaxed font-light">
                      {product.details.map((detail, idx) => (
                        <li key={idx}>{detail}</li>
                      ))}
                    </ul>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Material Accordion */}
            <div className="border-b border-brand-border/40 pb-4">
              <button
                onClick={() => toggleAccordion('care')}
                className="w-full flex justify-between items-center text-xs uppercase tracking-widest text-brand-charcoal hover:text-brand-gold transition-colors font-semibold"
              >
                <span>Material & Conscious Care</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${activeAccordion === 'care' ? 'rotate-180 text-brand-gold' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {activeAccordion === 'care' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-xs text-brand-text-muted leading-relaxed font-light">
                      Collaboratively made with registered handloom collectives. We recommend delicate hand wash in low-impact cold water baths with mild detergents to protect fiber resilience. Air dry flat out of direct exposure.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Shipping Accordion */}
            <div className="border-b border-brand-border/40 pb-4">
              <button
                onClick={() => toggleAccordion('shipping')}
                className="w-full flex justify-between items-center text-xs uppercase tracking-widest text-brand-charcoal hover:text-brand-gold transition-colors font-semibold"
              >
                <span>Shipping & Circular Returns</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-300 ${activeAccordion === 'shipping' ? 'rotate-180 text-brand-gold' : ''}`}
                />
              </button>
              <AnimatePresence initial={false}>
                {activeAccordion === 'shipping' && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden"
                  >
                    <p className="mt-3 text-xs text-brand-text-muted leading-relaxed font-light">
                      We offer complimentary climate-neutral worldwide shipping on all orders. Standard delivery arrives within 3-5 business days. Return window is extended to 30 days. We provide pre-paid shipping labels to facilitate circular return options.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Quick value badges */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center text-[9px] sm:text-[10px] text-brand-text-muted pt-4 border-t border-brand-border/40">
            <div className="flex flex-col items-center space-y-1">
              <Truck size={14} className="text-brand-gold" />
              <span>Free Delivery</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <RefreshCw size={14} className="text-brand-gold" />
              <span>30-Day Returns</span>
            </div>
            <div className="flex flex-col items-center space-y-1">
              <ShieldCheck size={14} className="text-brand-gold" />
              <span>Secured Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky bar: sizes + add to cart always reachable */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 backdrop-blur-md border-t border-brand-border/60 shadow-[0_-8px_30px_rgba(0,0,0,0.08)] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <p className="text-[9px] font-bold uppercase tracking-widest text-brand-gold mb-2">
          Select Size
        </p>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none [-webkit-overflow-scrolling:touch]">
          {displaySizes.map((size) => (
            <button
              key={`sticky-${size}`}
              type="button"
              onClick={() => {
                setSelectedSize(size);
                setSizeError(false);
              }}
              className={`shrink-0 min-w-[2.75rem] min-h-[2.75rem] px-3 rounded-lg border text-xs font-bold touch-manipulation ${
                selectedSize === size
                  ? 'border-[#8b1a2a] bg-[#8b1a2a] text-white'
                  : 'border-brand-border text-brand-charcoal bg-white'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
        {sizeError && (
          <p className="text-red-500 text-[10px] font-medium mb-2">Tap a size above first</p>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex-1 bg-[#8b1a2a] text-white py-3.5 font-bold tracking-widest text-xs uppercase rounded-lg touch-manipulation"
          >
            Add to Cart
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            className="border border-brand-border text-brand-charcoal px-4 rounded-lg flex items-center justify-center touch-manipulation"
            aria-label="Toggle Wishlist"
          >
            <Heart size={18} className={isFavorite ? 'fill-brand-gold text-brand-gold' : ''} />
          </button>
        </div>
      </div>

      {/* Recommendations Carousel/Grid */}
      {recommendations.length > 0 && (
        <section className="border-t border-brand-border/40 pt-16">
          <div className="mb-12 text-left">
            <span className="text-[10px] tracking-[0.3em] uppercase text-brand-gold font-bold">Curated Selections</span>
            <h2 className="font-serif text-2xl md:text-3xl text-brand-charcoal mt-2 tracking-wide font-light">
              Complete the Look
            </h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {recommendations.map((recProduct) => (
              <ProductCard key={recProduct.id} product={recProduct} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
