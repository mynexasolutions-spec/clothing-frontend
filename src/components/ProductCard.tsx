import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import type { Product } from '../data/products';
import { useShop } from '../context/ShopContext';
import { ImagePlaceholder } from './ImagePlaceholder';
import { motion, AnimatePresence, useInView } from 'framer-motion';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { toggleWishlist, isInWishlist, addToCart } = useShop();
  const [isHovered, setIsHovered] = useState(false);
  const [showMobileSizes, setShowMobileSizes] = useState(false);
  const [addedSize, setAddedSize] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '80px' });

  const sizes = product.sizes?.length > 0 ? product.sizes : ['S', 'M', 'L'];
  const isFavorite = isInWishlist(product.id);

  const handleQuickAdd = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const defaultColor = product.colors[0];
    addToCart(product, 1, size, defaultColor);
    
    setAddedSize(size);
    setTimeout(() => setAddedSize(null), 2000);
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 12 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: 0.35 }}
      className="group relative flex flex-col font-display bg-white p-3 border border-brand-border/25 rounded-2xl hover:shadow-lg transition-all duration-300"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Product Image Frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-brand-cream border border-brand-border/30">
        {/* Badges */}
        <div className="absolute left-3 top-3 z-10 flex flex-col gap-1.5 pointer-events-none">
          {product.isNew && (
            <span className="bg-emerald-500 text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-sm">
              New
            </span>
          )}
          {product.isBestSeller && (
            <span className="bg-[#8b1a2a] text-white text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-sm">
              Best Seller
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          className="absolute right-3 top-3 z-10 p-2 glass-light rounded-full text-brand-charcoal hover:bg-brand-gold hover:text-brand-charcoal hover:scale-110 active:scale-95 transition-all duration-300"
          aria-label="Add to Wishlist"
        >
          <Heart
            size={14}
            className={isFavorite ? 'fill-brand-gold text-brand-gold' : 'text-brand-charcoal'}
          />
        </button>

        {/* Image Element replaced by Placeholder */}
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ImagePlaceholder
            aspectRatio="aspect-[3/4]"
            src={product.images?.[0]}
            alt={product.name}
            imageWidth={400}
            loading="lazy"
            label="Superior Trends"
            subLabel={product.name}
          />
        </Link>

        {/* Quick Add Overlay — desktop hover only */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="absolute inset-x-0 bottom-0 glass py-4 px-3 hidden md:flex flex-col items-center justify-center space-y-2 z-20"
            >
              <span className="text-[9px] tracking-[0.2em] uppercase font-bold text-brand-gold">
                {addedSize ? `Added Size ${addedSize}!` : 'Quick Add'}
              </span>
              <div className="flex flex-wrap gap-1.5 justify-center">
                {sizes.map((size) => (
                  <button
                    key={size}
                    onClick={(e) => handleQuickAdd(e, size)}
                    className="min-w-[2rem] h-8 px-1 rounded-none border border-brand-charcoal/10 hover:border-brand-gold hover:bg-brand-gold hover:text-brand-charcoal text-[10px] font-semibold flex items-center justify-center transition-colors duration-200"
                    disabled={!!addedSize}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Info Section */}
      <div className="mt-4 flex flex-col flex-1 justify-between">
        <div>
          <span className="text-sm font-bold uppercase tracking-widest text-brand-text-muted leading-snug">
            {product.category}
          </span>
          <h3 className="mt-1.5 font-display text-base sm:text-lg font-black text-brand-charcoal line-clamp-2 leading-snug hover:text-[#8b1a2a] transition-colors">
            <Link to={`/product/${product.id}`}>{product.name}</Link>
          </h3>
        </div>
        
        {/* Pricing & Rating Summary */}
        <div className="mt-3 flex justify-between items-center border-t border-brand-border/30 pt-2">
          <span className="text-base font-black text-[#8b1a2a]">﷼{Number(product.price).toLocaleString('en-OM')}</span>
          <span className="text-sm text-brand-text-muted font-medium">
            ★ {product.rating} <span className="text-sm">({product.reviews})</span>
          </span>
        </div>

        {/* Mobile: tap to show sizes (no hover on touch) */}
        <div className="mt-3 md:hidden border-t border-brand-border/30 pt-3">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowMobileSizes((v) => !v);
            }}
            className="w-full text-xs sm:text-sm font-bold uppercase tracking-widest text-[#8b1a2a] border border-[#8b1a2a]/30 py-2.5 rounded-lg hover:bg-[#8b1a2a]/5"
          >
            {showMobileSizes ? 'Hide Sizes' : 'Select Size'}
          </button>
          <AnimatePresence>
            {showMobileSizes && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex flex-wrap gap-2 justify-center pt-3 pb-1">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={(e) => {
                        handleQuickAdd(e, size);
                        setShowMobileSizes(false);
                      }}
                      className="min-w-[2.75rem] min-h-[2.75rem] px-2 border border-brand-border text-[11px] font-bold uppercase rounded-lg active:bg-[#8b1a2a] active:text-white active:border-[#8b1a2a]"
                      disabled={!!addedSize}
                    >
                      {size}
                    </button>
                  ))}
                </div>
                {addedSize && (
                  <p className="text-center text-[10px] font-bold text-emerald-600 pt-1">
                    Added size {addedSize}!
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};
