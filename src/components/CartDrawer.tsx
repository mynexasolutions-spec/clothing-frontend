import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, Tag, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { getProductImageUrl } from '../lib/optimizeImage';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    cartTotal,
    discount,
    promoCode,
    applyPromo,
  } = useShop();

  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const navigate = useNavigate();

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError('');
    const success = applyPromo(promoInput);
    if (success) {
      setPromoInput('');
    } else {
      setPromoError('Invalid promo code. Try "WELCOME20".');
    }
  };

  const finalDiscount = cartTotal * discount;
  const grandTotal = cartTotal - finalDiscount;

  const handleCheckoutClick = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-brand-charcoal/40 backdrop-blur-sm"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:max-w-md bg-brand-cream border-l border-brand-border/40 shadow-2xl flex flex-col h-dvh font-display text-left"
          >
            <div className="p-5 sm:p-6 border-b border-brand-border/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] tracking-[0.25em] uppercase text-[#8b1a2a] font-bold">
                  Superior Trends
                </span>
                <h2 className="font-display text-xl sm:text-2xl font-extrabold text-brand-charcoal uppercase tracking-tight mt-1">
                  My Basket
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsCartOpen(false)}
                className="text-brand-charcoal/60 hover:text-[#8b1a2a] p-2 rounded-full hover:bg-white transition-all"
                aria-label="Close Cart"
              >
                <X size={22} />
              </button>
            </div>

            <div className="grow overflow-y-auto py-4 px-5 sm:px-6 space-y-5">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-5 py-8">
                  <div className="w-14 h-14 rounded-full border border-brand-border/40 flex items-center justify-center text-[#d4af37]">
                    <X size={24} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-brand-charcoal uppercase">
                      Your basket is empty
                    </h3>
                    <p className="text-sm text-brand-text-muted max-w-xs mx-auto mt-2">
                      Explore our collections and add pieces from the shop.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/shop');
                    }}
                    className="bg-[#8b1a2a] text-white hover:bg-[#6b1420] px-6 py-3 text-xs tracking-widest uppercase font-bold rounded-full transition-colors"
                  >
                    Browse Shop
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const imageUrl = getProductImageUrl(item.product.images, 200);
                  return (
                    <div
                      key={`${item.product.id}-${item.selectedSize}-${item.selectedColor.name}-${idx}`}
                      className="flex gap-4 border-b border-brand-border/40 pb-5 last:border-0"
                    >
                      <div className="w-20 h-24 shrink-0 overflow-hidden rounded-lg border border-brand-border/40 bg-[#F3EFEA]">
                        {imageUrl ? (
                          <img
                            src={imageUrl}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                            decoding="async"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center px-1">
                            <span className="text-[9px] uppercase tracking-wider text-brand-text-muted text-center font-bold">
                              No image
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-between min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm text-brand-charcoal font-extrabold uppercase tracking-wide line-clamp-2 font-display">
                              {item.product.name}
                            </h4>
                            <span className="text-sm text-[#8b1a2a] font-black shrink-0">
                              ﷼{Number(item.product.price).toLocaleString('en-OM')}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-xs text-brand-text-muted">
                            <span>Size: {item.selectedSize}</span>
                            <span className="flex items-center gap-1">
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-brand-charcoal/10"
                                style={{ backgroundColor: item.selectedColor.hex }}
                              />
                              {item.selectedColor.name}
                            </span>
                          </div>
                        </div>

                        <div className="flex justify-between items-center mt-3">
                          <div className="flex items-center border border-brand-border/40 rounded-lg bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id,
                                  item.selectedSize,
                                  item.selectedColor.name,
                                  item.quantity - 1,
                                  item.id,
                                )
                              }
                              className="px-2.5 py-1.5 text-brand-charcoal/60 hover:text-[#8b1a2a] transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="px-3 text-sm font-bold text-brand-charcoal">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  item.product.id,
                                  item.selectedSize,
                                  item.selectedColor.name,
                                  item.quantity + 1
                                )
                              }
                              className="px-2.5 py-1.5 text-brand-charcoal/60 hover:text-[#8b1a2a] transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(
                                item.product.id,
                                item.selectedSize,
                                item.selectedColor.name,
                                item.id,
                              )
                            }
                            className="text-brand-charcoal/40 hover:text-red-600 transition-colors p-1.5"
                            aria-label="Remove item"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {cart.length > 0 && (
              <div className="border-t border-brand-border/40 p-5 sm:p-6 space-y-5 bg-white">
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-[#d4af37]" size={14} />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={promoCode ? `Applied: ${promoCode}` : 'Promo (e.g. WELCOME20)'}
                      className="w-full bg-brand-cream border border-brand-border/60 py-2.5 pl-9 pr-4 text-xs uppercase tracking-wider text-brand-charcoal placeholder-brand-text-muted focus:outline-none focus:border-[#d4af37] rounded-lg font-display"
                    />
                  </div>
                  <button
                    type="submit"
                    className="border border-brand-border/60 hover:border-[#8b1a2a] text-brand-charcoal hover:bg-[#8b1a2a] hover:text-white px-4 py-2.5 text-xs font-bold tracking-wider transition-colors uppercase rounded-lg"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p className="text-red-600 text-xs font-medium">{promoError}</p>}
                {promoCode && (
                  <p className="text-emerald-600 text-xs font-medium">
                    Promo &quot;{promoCode}&quot; applied.
                  </p>
                )}

                <div className="space-y-2 text-sm text-brand-text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-brand-charcoal font-semibold">
                      ﷼{Number(cartTotal).toLocaleString('en-OM')}
                    </span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({discount * 100}%)</span>
                      <span>-﷼{Number(finalDiscount).toLocaleString('en-OM')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-brand-charcoal font-semibold">Complimentary</span>
                  </div>
                  <div className="border-t border-brand-border/40 pt-3 flex justify-between">
                    <span className="font-display font-extrabold text-brand-charcoal uppercase">Total</span>
                    <span className="font-display text-lg font-black text-[#8b1a2a]">
                      ﷼{Number(grandTotal).toLocaleString('en-OM')}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleCheckoutClick}
                  className="w-full bg-[#8b1a2a] text-white hover:bg-[#6b1420] py-4 flex items-center justify-center gap-2 tracking-widest text-xs uppercase font-bold rounded-full shadow-md transition-colors"
                >
                  Proceed to Checkout <ArrowRight size={14} />
                </button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
