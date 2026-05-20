import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Lock, CreditCard, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ImagePlaceholder } from '../components/ImagePlaceholder';

type CheckoutStep = 'shipping' | 'payment' | 'confirmation';

export const Checkout: React.FC = () => {
  const { cart, cartTotal, discount, clearCart } = useShop();
  const [step, setStep] = useState<CheckoutStep>('shipping');

  // Form States
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    postalCode: '',
    phone: '',
    cardName: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateShipping = () => {
    const errors: Record<string, string> = {};
    if (!formData.email) errors.email = 'Email is required';
    if (!formData.firstName) errors.firstName = 'First name is required';
    if (!formData.lastName) errors.lastName = 'Last name is required';
    if (!formData.address) errors.address = 'Address is required';
    if (!formData.city) errors.city = 'City is required';
    if (!formData.postalCode) errors.postalCode = 'Postal code is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validatePayment = () => {
    const errors: Record<string, string> = {};
    if (!formData.cardName) errors.cardName = 'Name on card is required';
    if (!formData.cardNumber || formData.cardNumber.replace(/\s/g, '').length < 16) {
      errors.cardNumber = 'Valid card number is required';
    }
    if (!formData.cardExpiry || !formData.cardExpiry.includes('/')) {
      errors.cardExpiry = 'Expiry date (MM/YY) is required';
    }
    if (!formData.cardCvc || formData.cardCvc.length < 3) {
      errors.cardCvc = 'CVC is required';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'shipping') {
      if (validateShipping()) {
        setStep('payment');
      }
    } else if (step === 'payment') {
      if (validatePayment()) {
        setStep('confirmation');
        clearCart(); // Complete order, empty cart
      }
    }
  };

  const finalDiscount = cartTotal * discount;
  const grandTotal = cartTotal - finalDiscount;

  // Handle empty cart state unless we are on confirmation step
  if (cart.length === 0 && step !== 'confirmation') {
    return (
      <div className="py-24 text-center max-w-md mx-auto px-4 min-h-[60vh] flex flex-col justify-center space-y-6">
        <h2 className="font-serif text-3xl text-brand-charcoal font-light">Checkout Unavailable</h2>
        <p className="text-sm text-brand-text-muted">
          Your shopping cart is currently empty. Add items to checkout.
        </p>
        <Link
          to="/shop"
          className="inline-block bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal px-6 py-3 text-xs tracking-widest uppercase font-bold transition-all duration-300"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 min-h-screen font-display overflow-x-hidden">
      {/* Checkout Steps Navigation Indicator */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-4 md:gap-8 mb-8 sm:mb-12 text-[10px] sm:text-xs md:text-sm uppercase tracking-widest">
        <span className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 ${step === 'shipping' ? 'text-brand-gold font-bold bg-brand-gold/10 sm:bg-transparent' : 'text-brand-charcoal/40'}`}>
          01. Shipping
        </span>
        <ChevronRight size={14} className="text-brand-charcoal/20 hidden sm:block shrink-0" />
        <span className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 ${step === 'payment' ? 'text-brand-gold font-bold bg-brand-gold/10 sm:bg-transparent' : 'text-brand-charcoal/40'}`}>
          02. Payment
        </span>
        <ChevronRight size={14} className="text-brand-charcoal/20 hidden sm:block shrink-0" />
        <span className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 ${step === 'confirmation' ? 'text-brand-gold font-bold bg-brand-gold/10 sm:bg-transparent' : 'text-brand-charcoal/40'}`}>
          03. Confirmed
        </span>
      </div>

      <AnimatePresence mode="wait">
        {step !== 'confirmation' ? (
          <motion.div
            key="checkout-funnel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
          >
            {/* Left side Form Inputs */}
            <div className="lg:col-span-7">
              <form onSubmit={handleNextStep} className="space-y-6 sm:space-y-8 bg-brand-card border border-brand-border/40 p-4 sm:p-6 md:p-8 rounded-xl">
                {step === 'shipping' && (
                  <div className="space-y-6">
                    <h2 className="font-serif text-2xl text-brand-charcoal font-light tracking-wide border-b border-brand-border/40 pb-4">
                      Shipping Details
                    </h2>

                    {/* Email */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Email address</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="email@example.com"
                      />
                      {formErrors.email && <p className="text-red-500 text-[10px] text-left">{formErrors.email}</p>}
                    </div>

                    {/* First & Last Name */}
                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        />
                        {formErrors.firstName && <p className="text-red-500 text-[10px]">{formErrors.firstName}</p>}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        />
                        {formErrors.lastName && <p className="text-red-500 text-[10px]">{formErrors.lastName}</p>}
                      </div>
                    </div>

                    {/* Address & Suite */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Street Address</label>
                      <input
                        type="text"
                        name="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="Street address, P.O. box"
                      />
                      {formErrors.address && <p className="text-red-500 text-[10px]">{formErrors.address}</p>}
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Apartment, suite, unit (optional)</label>
                      <input
                        type="text"
                        name="apartment"
                        value={formData.apartment}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="Apartment 4B, Suite 300, etc."
                      />
                    </div>

                    {/* City & Postal Code */}
                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">City</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        />
                        {formErrors.city && <p className="text-red-500 text-[10px]">{formErrors.city}</p>}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Postal Code</label>
                        <input
                          type="text"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        />
                        {formErrors.postalCode && <p className="text-red-500 text-[10px]">{formErrors.postalCode}</p>}
                      </div>
                    </div>

                    {/* Phone */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="For delivery notifications"
                      />
                    </div>
                  </div>
                )}

                {step === 'payment' && (
                  <div className="space-y-6">
                    <div className="flex justify-between items-center border-b border-brand-border/40 pb-4">
                      <h2 className="font-serif text-2xl text-brand-charcoal font-light tracking-wide">
                        Secure Payment
                      </h2>
                      <span className="flex items-center gap-1 text-[10px] text-brand-charcoal/50 tracking-wider">
                        <Lock size={12} className="text-brand-gold" /> Encrypted SSL connection
                      </span>
                    </div>

                    <div className="bg-brand-cream border border-brand-border/60 p-4 flex gap-4 items-center">
                      <CreditCard className="text-brand-gold" size={24} />
                      <div className="text-left">
                        <h4 className="text-xs font-semibold text-brand-charcoal uppercase tracking-wider">Credit or Debit Card</h4>
                        <p className="text-[10px] text-brand-text-muted mt-0.5">We accept Visa, Mastercard, and American Express.</p>
                      </div>
                    </div>

                    {/* Cardholder Name */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Name on Card</label>
                      <input
                        type="text"
                        name="cardName"
                        value={formData.cardName}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="John Doe"
                      />
                      {formErrors.cardName && <p className="text-red-500 text-[10px]">{formErrors.cardName}</p>}
                    </div>

                    {/* Card Number */}
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Card Number</label>
                      <input
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                        placeholder="4111 2222 3333 4444"
                      />
                      {formErrors.cardNumber && <p className="text-red-500 text-[10px]">{formErrors.cardNumber}</p>}
                    </div>

                    {/* Expiry & CVC */}
                    <div className="grid grid-cols-2 gap-4 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Expiration (MM/YY)</label>
                        <input
                          type="text"
                          name="cardExpiry"
                          value={formData.cardExpiry}
                          onChange={handleInputChange}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                          placeholder="12/28"
                        />
                        {formErrors.cardExpiry && <p className="text-red-500 text-[10px]">{formErrors.cardExpiry}</p>}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] tracking-wider uppercase text-brand-charcoal/50">Security Code (CVC)</label>
                        <input
                          type="password"
                          name="cardCvc"
                          value={formData.cardCvc}
                          onChange={handleInputChange}
                          maxLength={4}
                          className="w-full bg-brand-cream border border-brand-border/60 p-3 text-xs tracking-wider text-brand-charcoal focus:outline-none focus:border-brand-gold"
                          placeholder="123"
                        />
                        {formErrors.cardCvc && <p className="text-red-500 text-[10px]">{formErrors.cardCvc}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex gap-4 pt-4 border-t border-brand-border/40 justify-between">
                  {step === 'payment' ? (
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="border border-brand-border/60 hover:border-brand-charcoal hover:text-brand-charcoal px-6 py-3 text-xs uppercase tracking-widest text-brand-charcoal/60 transition-colors flex items-center gap-2"
                    >
                      <ArrowLeft size={12} /> Back
                    </button>
                  ) : (
                    <div />
                  )}

                  <button
                    type="submit"
                    className="bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal px-8 py-3.5 text-xs font-bold uppercase tracking-widest transition-colors duration-300 flex items-center gap-2 ml-auto"
                  >
                    {step === 'shipping' ? (
                      <>
                        Continue to Payment <ArrowRight size={14} />
                      </>
                    ) : (
                      <>
                        Authorize Order (₹{Number(grandTotal).toLocaleString('en-IN')}) <Sparkles size={14} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Right side Order Summary details */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-brand-card border border-brand-border/40 p-6 md:p-8 space-y-6 text-left">
                <h3 className="font-serif text-xl text-brand-charcoal font-light tracking-wide border-b border-brand-border/40 pb-4">
                  Bag Summary
                </h3>

                {/* Cart Items List */}
                <div className="space-y-4 max-h-72 overflow-y-auto pr-2">
                  {cart.map((item, idx) => (
                    <div key={`${item.product.id}-${idx}`} className="flex space-x-3 text-xs">
                      <div className="w-12 h-16 bg-brand-cream overflow-hidden border border-brand-border/40 flex-shrink-0">
                        {/* Image Placeholder inside checkout preview */}
                        <ImagePlaceholder
                          aspectRatio="aspect-[3/4]"
                          label="Preview"
                          subLabel={item.product.name}
                          className="scale-90"
                        />
                      </div>
                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h4 className="text-brand-charcoal/80 font-medium font-sans">{item.product.name}</h4>
                          <p className="text-[10px] text-brand-text-muted mt-0.5">
                            Size {item.selectedSize} • {item.selectedColor.name}
                          </p>
                        </div>
                        <div className="flex justify-between items-center text-brand-charcoal/50">
                          <span>Qty {item.quantity}</span>
                          <span className="text-brand-gold font-bold">₹{Number(item.product.price).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Costs details summary */}
                <div className="border-t border-brand-border/40 pt-6 space-y-3 text-xs text-brand-text-muted">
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
                    <span>Delivery</span>
                    <span className="text-brand-charcoal font-medium">Complimentary</span>
                  </div>
                  <div className="border-t border-brand-border/40 pt-4 flex justify-between text-sm font-semibold text-brand-charcoal">
                    <span className="font-serif">Total Due</span>
                    <span className="text-brand-gold text-base font-bold">₹{Number(grandTotal).toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          /* Confirmation Screen */
          <motion.div
            key="checkout-confirmation"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-brand-card border border-brand-border/40 max-w-xl mx-auto p-8 md:p-12 text-center space-y-8"
          >
            <div className="w-16 h-16 rounded-full bg-brand-gold/10 border border-brand-gold/20 flex items-center justify-center text-brand-gold mx-auto animate-bounce">
              <CheckCircle2 size={36} />
            </div>

            <div className="space-y-3">
              <span className="text-[10px] tracking-[0.3em] uppercase text-brand-gold font-bold">Thank you for your order</span>
              <h2 className="font-serif text-3xl md:text-4xl text-brand-charcoal font-light">
                Purchase Confirmed
              </h2>
              <p className="text-sm text-brand-text-muted leading-relaxed font-light max-w-md mx-auto">
                We have registered your order <strong className="text-brand-gold font-medium">#ST-83921</strong>. A confirmation email with invoice details and tracking coordinates will be sent to <span className="text-brand-charcoal font-semibold">{formData.email}</span> shortly.
              </p>
            </div>

            {/* Estimated Shipping Block */}
            <div className="bg-[#F3EFEA] border border-brand-border/40 p-4 text-xs text-brand-text-muted max-w-sm mx-auto text-left space-y-2">
              <p className="font-bold text-brand-charcoal uppercase tracking-wider text-[10px]">Estimated Delivery</p>
              <p>Standard Climate-Neutral Delivery</p>
              <p className="text-brand-gold font-bold">May 24 – May 26, 2026</p>
            </div>

            <div className="pt-4 border-t border-brand-border/40">
              <Link
                to="/"
                className="inline-block bg-brand-charcoal text-brand-cream hover:bg-brand-gold hover:text-brand-charcoal px-8 py-4 text-xs font-bold uppercase tracking-widest transition-colors duration-300"
              >
                Return to Storefront
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
