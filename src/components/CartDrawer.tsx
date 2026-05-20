import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, Plus, Minus, Trash2, Tag, ArrowRight } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlaceholder } from './ImagePlaceholder';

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
          {/* Backdrop Blur Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
            className="fixed inset-0 z-50 bg-brand-charcoal/40 backdrop-blur-sm"
          />

          {/* Sliding Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full sm:max-w-md bg-brand-cream border-l border-brand-border/40 shadow-2xl flex flex-col h-[100dvh] text-left"
          >
            {/* Drawer Header */}
            <div className="p-6 border-b border-brand-border/40 flex items-center justify-between">
              <h2 className="font-serif text-2xl tracking-wider text-brand-charcoal font-light">My Basket</h2>
              <button
                onClick={() => setIsCartOpen(false)}
                className="text-brand-charcoal/60 hover:text-brand-charcoal p-1 rounded-full hover:bg-brand-charcoal/5 transition-all"
                aria-label="Close Cart"
              >
                <X size={22} />
              </button>
            </div>

            {/* Cart Items Area */}
            <div className="flex-grow overflow-y-auto py-4 px-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                  <div className="w-16 h-16 rounded-full border border-brand-border/40 flex items-center justify-center text-brand-charcoal/30">
                    <X size={28} />
                  </div>
                  <div>
                    <h3 className="font-serif text-xl text-brand-charcoal mb-2 font-light">Your basket is empty</h3>
                    <p className="text-xs text-brand-text-muted max-w-xs mx-auto">
                      Explore our collections and discover garments tailored to express your personal elegance.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setIsCartOpen(false);
                      navigate('/shop');
                    }}
                    className="bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal transition-colors duration-300 px-6 py-3 tracking-widest text-xs uppercase font-bold"
                  >
                    Browse Collections
                  </button>
                </div>
              ) : (
                cart.map((item, idx) => (
                  <div
                    key={`${item.product.id}-${item.selectedSize}-${item.selectedColor.name}-${idx}`}
                    className="flex space-x-4 border-b border-brand-border/40 pb-6 last:border-0"
                  >
                    {/* Item Image Placeholder */}
                    <div className="w-20 h-24 bg-brand-card overflow-hidden flex-shrink-0 border border-brand-border/40">
                      <ImagePlaceholder
                        aspectRatio="aspect-[3/4]"
                        src={item.product.images?.[0]}
                        alt={item.product.name}
                        label="Item"
                        subLabel=""
                        className="scale-90"
                      />
                    </div>

                    {/* Item Content */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start">
                          <h4 className="text-xs text-brand-charcoal font-medium tracking-wide font-sans">
                            {item.product.name}
                          </h4>
                          <span className="text-xs text-brand-gold font-bold">
                            ₹{Number(item.product.price).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <div className="flex items-center space-x-3 mt-1 text-[10px] text-brand-text-muted">
                          <span>Size: {item.selectedSize}</span>
                          <span className="flex items-center space-x-1">
                            <span>Color:</span>
                            <span
                              className="w-2 h-2 rounded-full inline-block border border-brand-charcoal/10"
                              style={{ backgroundColor: item.selectedColor.hex }}
                            />
                            <span>{item.selectedColor.name}</span>
                          </span>
                        </div>
                      </div>

                      {/* Quantity Controls & Remove */}
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex items-center border border-brand-border/40 rounded-none bg-brand-card">
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.selectedSize,
                                item.selectedColor.name,
                                item.quantity - 1
                              )
                            }
                            className="px-2 py-1 text-brand-charcoal/60 hover:text-brand-charcoal transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="px-3 text-xs font-semibold text-brand-charcoal">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.selectedSize,
                                item.selectedColor.name,
                                item.quantity + 1
                              )
                            }
                            className="px-2 py-1 text-brand-charcoal/60 hover:text-brand-charcoal transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        <button
                          onClick={() =>
                            removeFromCart(
                              item.product.id,
                              item.selectedSize,
                              item.selectedColor.name
                            )
                          }
                          className="text-brand-charcoal/40 hover:text-red-500 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Cart Footer Summary (Visible only if cart has items) */}
            {cart.length > 0 && (
              <div className="border-t border-brand-border/40 p-6 space-y-6 bg-brand-card">
                {/* Coupon Code Entry */}
                <form onSubmit={handleApplyPromo} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 text-brand-charcoal/30" size={14} />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder={promoCode ? `Applied: ${promoCode}` : "Promo Code (e.g. WELCOME20)"}
                      className="w-full bg-brand-cream border border-brand-border/60 py-2 pl-9 pr-4 text-xs uppercase tracking-wider text-brand-charcoal placeholder-brand-charcoal/30 focus:outline-none focus:border-brand-gold transition-colors"
                    />
                  </div>
                  <button
                    type="submit"
                    className="border border-brand-border/60 hover:border-brand-charcoal text-brand-charcoal hover:bg-brand-charcoal hover:text-brand-cream px-4 py-2 text-xs font-bold tracking-wider transition-colors uppercase"
                  >
                    Apply
                  </button>
                </form>
                {promoError && <p className="text-red-500 text-[10px] tracking-wide mt-1">{promoError}</p>}
                {promoCode && (
                  <p className="text-emerald-600 text-[10px] tracking-wide mt-1">
                    Promo code "{promoCode}" applied successfully!
                  </p>
                )}

                {/* Subtotals & Math */}
                <div className="space-y-2 text-xs text-brand-text-muted">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-brand-charcoal font-medium">₹{Number(cartTotal).toLocaleString('en-IN')}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount ({discount * 100}%)</span>
                      <span>-₹{Number(finalDiscount).toLocaleString('en-IN')}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    <span className="text-brand-charcoal font-medium">Complimentary</span>
                  </div>
                  <div className="border-t border-brand-border/40 my-2 pt-2 flex justify-between text-sm font-semibold text-brand-charcoal">
                    <span className="font-serif">Total Due</span>
                    <span className="text-brand-gold text-base font-bold">₹{Number(grandTotal).toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Actions */}
                <button
                  onClick={handleCheckoutClick}
                  className="w-full bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal transition-colors duration-300 py-4 flex items-center justify-center gap-2 tracking-widest text-xs uppercase font-bold shadow-md"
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
