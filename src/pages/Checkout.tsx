import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronRight,
  Lock,
  ArrowLeft,
  ArrowRight,
  Loader2,
  Smartphone,
  Banknote,
  CreditCard,
} from 'lucide-react';
import { useShop } from '../context/ShopContext';
import { useAuthStore } from '../store/useAuthStore';
import { motion, AnimatePresence } from 'framer-motion';
import { getProductImageUrl } from '../lib/optimizeImage';
import { formatINR } from '../lib/formatCurrency';
import { createCheckoutOrder, createRazorpayOrder, verifyRazorpayPayment } from '../lib/api';
import { loadRazorpayScript, openRazorpayCheckout } from '../lib/razorpay';
import { useToast } from '../hooks/useToast';
import { useSettings } from '../hooks/useSettings';
import { useApplyCouponMutation, useActiveCoupons } from '../hooks/useCoupons';
import type { OrderRow } from '../lib/orderTypes';

type CheckoutStep = 'shipping' | 'payment' | 'confirmation';
type PaymentMethod = 'RAZORPAY' | 'COD';

export const Checkout: React.FC = () => {
  const navigate = useNavigate();
  const { cart, cartTotal, discount, clearCart } = useShop();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthStore();
  const { showToast } = useToast();

  const { data: settings } = useSettings();
  const { data: activeCoupons } = useActiveCoupons();
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponError, setCouponError] = useState('');
  const applyCouponMutation = useApplyCouponMutation();

  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('RAZORPAY');
  const [payLoading, setPayLoading] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRow | null>(null);

  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    address: '',
    apartment: '',
    city: '',
    postalCode: '',
    phone: '',
    state: 'India',
  });

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth?redirect=/checkout', { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  useEffect(() => {
    if (user?.email && !formData.email) {
      setFormData((prev) => ({
        ...prev,
        email: user.email,
        firstName: user.name?.split(' ')[0] || prev.firstName,
        lastName: user.name?.split(' ').slice(1).join(' ') || prev.lastName,
      }));
    }
  }, [user]);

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

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponError('');
    try {
      const res = await applyCouponMutation.mutateAsync({
        code: couponCode.trim(),
        subtotal: cartTotal,
      });
      setAppliedCoupon(res.coupon);
      setCouponDiscount(res.discount);
      showToast('Coupon code applied!', 'success');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Invalid coupon code';
      setCouponError(msg);
      showToast(msg, 'error');
    }
  };

  const codAllowed = settings?.cod_allowed !== 'false';
  const freeShippingThreshold = Number(settings?.free_shipping_threshold ?? '1500');
  const standardShippingCharge = Number(settings?.shipping_charge ?? '100');
  const shippingFee = cartTotal >= freeShippingThreshold || cartTotal === 0 ? 0 : standardShippingCharge;

  const systemDiscount = cartTotal * discount;
  const finalDiscount = systemDiscount + couponDiscount;
  const grandTotal = Math.round(cartTotal - finalDiscount + shippingFee);

  const buildOrderPayload = () => ({
    shippingAddress: { ...formData },
    items: cart.map((item) => ({
      productId: item.product.id,
      productName: item.product.name,
      sku: item.product.sku,
      quantity: item.quantity,
      price: item.product.price,
      image: item.product.images?.[0],
    })),
    subtotal: cartTotal,
    discount: finalDiscount,
    shipping: shippingFee,
    tax: 0,
    total: grandTotal,
  });

  const handlePayWithCod = async () => {
    if (!validateShipping()) {
      setStep('shipping');
      showToast('Please complete shipping details', 'error');
      return;
    }

    setPayLoading(true);
    try {
      const order = await createCheckoutOrder({
        ...buildOrderPayload(),
        paymentMethod: 'COD',
      });
      await clearCart();
      setConfirmedOrder(order);
      setStep('confirmation');
      showToast('Order placed! Pay cash when your order is delivered.', 'success');
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not place order. Please try again.';
      showToast(msg, 'error');
    } finally {
      setPayLoading(false);
    }
  };

  const handlePayWithRazorpay = async () => {
    if (!validateShipping()) {
      setStep('shipping');
      showToast('Please complete shipping details', 'error');
      return;
    }

    setPayLoading(true);
    try {
      const scriptOk = await loadRazorpayScript();
      if (!scriptOk) {
        showToast('Could not load payment gateway. Check your connection.', 'error');
        return;
      }

      const order = await createCheckoutOrder({
        ...buildOrderPayload(),
        paymentMethod: 'RAZORPAY',
      });

      const { razorpayOrder, keyId } = await createRazorpayOrder(order.id);

      openRazorpayCheckout({
        key: keyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency || 'OMR',
        name: 'Superior Trends',
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          contact: formData.phone,
        },
        theme: { color: '#8b1a2a' },
        handler: async (response) => {
          try {
            const { order: verified } = await verifyRazorpayPayment({
              razorpayPaymentId: response.razorpay_payment_id,
              razorpayOrderId: response.razorpay_order_id,
              razorpaySignature: response.razorpay_signature,
            });
            await clearCart();
            setConfirmedOrder(verified || order);
            setStep('confirmation');
            showToast('Payment successful! Thank you for your order.', 'success');
          } catch {
            showToast('Payment received but verification failed. Contact support with your payment ID.', 'error');
          } finally {
            setPayLoading(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPayLoading(false);
            showToast('Payment cancelled', 'info');
          },
        },
      });
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Could not start payment. Please try again.';
      showToast(msg, 'error');
      setPayLoading(false);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 'shipping' && validateShipping()) {
      setStep('payment');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center font-display">
        <Loader2 className="animate-spin text-[#8b1a2a]" size={32} />
      </div>
    );
  }

  if (cart.length === 0 && step !== 'confirmation') {
    return (
      <div className="py-24 text-center space-y-4 max-w-md mx-auto px-4 min-h-[50vh] flex flex-col justify-center font-display">
        <h2 className="font-display text-2xl font-extrabold uppercase">Checkout Unavailable</h2>
        <p className="text-sm text-brand-text-muted">Your cart is empty.</p>
        <Link
          to="/shop"
          className="inline-block bg-[#8b1a2a] text-white px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-full"
        >
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-12 min-h-screen font-display overflow-x-hidden bg-brand-cream">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2 sm:gap-4 md:gap-8 mb-8 sm:mb-12 text-[10px] sm:text-xs uppercase tracking-widest">
        <span
          className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 font-bold ${
            step === 'shipping' ? 'text-[#8b1a2a] bg-[#8b1a2a]/10 sm:bg-transparent' : 'text-brand-charcoal/40'
          }`}
        >
          01. Shipping
        </span>
        <ChevronRight size={14} className="text-brand-charcoal/20 hidden sm:block shrink-0" />
        <span
          className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 font-bold ${
            step === 'payment' ? 'text-[#8b1a2a] bg-[#8b1a2a]/10 sm:bg-transparent' : 'text-brand-charcoal/40'
          }`}
        >
          02. Payment
        </span>
        <ChevronRight size={14} className="text-brand-charcoal/20 hidden sm:block shrink-0" />
        <span
          className={`text-center py-2 sm:py-0 rounded-lg sm:rounded-none px-3 font-bold ${
            step === 'confirmation' ? 'text-[#8b1a2a] bg-[#8b1a2a]/10 sm:bg-transparent' : 'text-brand-charcoal/40'
          }`}
        >
          03. Confirmed
        </span>
      </div>

      <AnimatePresence mode="wait">
        {step === 'confirmation' ? (
          <motion.div
            key="checkout-confirmation"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-brand-border/40 max-w-xl mx-auto p-8 md:p-12 text-center space-y-6 rounded-2xl shadow-sm"
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-600 mx-auto">
              <CheckCircle2 size={36} />
            </div>
            <div className="space-y-2">
              <span className="text-[10px] tracking-[0.3em] uppercase text-[#8b1a2a] font-bold">
                Thank you
              </span>
              <h2 className="font-display text-2xl font-extrabold uppercase">Order Confirmed</h2>
              <p className="text-sm text-brand-text-muted">
                Order <strong className="text-[#8b1a2a]">{confirmedOrder?.orderNumber}</strong> — confirmation
                sent to {formData.email}
              </p>
              <p className="text-xs text-brand-text-muted pt-1">
                {confirmedOrder?.payments?.[0]?.paymentMethod === 'COD' ||
                paymentMethod === 'COD'
                  ? `Cash on delivery: pay ${formatINR(Number(confirmedOrder?.total ?? grandTotal))} when your order arrives.`
                  : 'Payment completed securely via Razorpay.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-4">
              <Link
                to="/orders"
                className="bg-[#8b1a2a] text-white px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-full"
              >
                View My Orders
              </Link>
              <Link
                to="/shop"
                className="border border-brand-border px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-full"
              >
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="checkout-funnel"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
          >
            <div className="lg:col-span-7">
              <form onSubmit={handleNextStep} className="space-y-6 bg-white border border-brand-border/40 p-4 sm:p-6 md:p-8 rounded-xl">
                {step === 'shipping' && (
                  <div className="space-y-4">
                    <h2 className="font-display text-xl font-extrabold uppercase border-b border-brand-border/40 pb-3">
                      Shipping Details
                    </h2>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-brand-text-muted">Email</label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="w-full border border-brand-border/60 rounded-lg p-3 text-sm focus:outline-none focus:border-[#d4af37]"
                      />
                      {formErrors.email && <p className="text-red-600 text-xs">{formErrors.email}</p>}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-brand-text-muted">First name</label>
                        <input name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full border rounded-lg p-3 text-sm" />
                        {formErrors.firstName && <p className="text-red-600 text-xs">{formErrors.firstName}</p>}
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] uppercase text-brand-text-muted">Last name</label>
                        <input name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full border rounded-lg p-3 text-sm" />
                        {formErrors.lastName && <p className="text-red-600 text-xs">{formErrors.lastName}</p>}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] uppercase text-brand-text-muted">Address</label>
                      <input name="address" value={formData.address} onChange={handleInputChange} className="w-full border rounded-lg p-3 text-sm" />
                      {formErrors.address && <p className="text-red-600 text-xs">{formErrors.address}</p>}
                    </div>
                    <input name="apartment" value={formData.apartment} onChange={handleInputChange} placeholder="Apartment (optional)" className="w-full border rounded-lg p-3 text-sm" />
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <input name="city" value={formData.city} onChange={handleInputChange} placeholder="City" className="w-full border rounded-lg p-3 text-sm" />
                        {formErrors.city && <p className="text-red-600 text-xs">{formErrors.city}</p>}
                      </div>
                      <div>
                        <input name="postalCode" value={formData.postalCode} onChange={handleInputChange} placeholder="PIN" className="w-full border rounded-lg p-3 text-sm" />
                        {formErrors.postalCode && <p className="text-red-600 text-xs">{formErrors.postalCode}</p>}
                      </div>
                    </div>
                    <input name="phone" value={formData.phone} onChange={handleInputChange} placeholder="Phone" className="w-full border rounded-lg p-3 text-sm" />
                  </div>
                )}

                {step === 'payment' && (
                  <div className="space-y-5">
                    <div className="flex justify-between items-center border-b border-brand-border/40 pb-3">
                      <h2 className="font-display text-xl font-extrabold uppercase">Payment</h2>
                      <span className="flex items-center gap-1 text-[10px] text-brand-text-muted">
                        <Lock size={12} className="text-[#d4af37]" /> Secure checkout
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('RAZORPAY')}
                        className={`text-left p-4 rounded-xl border-2 transition-all ${
                          !codAllowed ? 'sm:col-span-2' : ''
                        } ${
                          paymentMethod === 'RAZORPAY'
                            ? 'border-[#8b1a2a] bg-[#8b1a2a]/5 shadow-sm'
                            : 'border-brand-border/50 hover:border-[#8b1a2a]/40'
                        }`}
                      >
                        <CreditCard
                          className={`mb-2 ${paymentMethod === 'RAZORPAY' ? 'text-[#8b1a2a]' : 'text-neutral-400'}`}
                          size={24}
                        />
                        <p className="font-bold text-sm uppercase text-brand-charcoal">Razorpay</p>
                        <p className="text-[11px] text-brand-text-muted mt-1">UPI, cards, netbanking</p>
                      </button>

                      {codAllowed && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('COD')}
                          className={`text-left p-4 rounded-xl border-2 transition-all ${
                            paymentMethod === 'COD'
                              ? 'border-[#8b1a2a] bg-[#8b1a2a]/5 shadow-sm'
                              : 'border-brand-border/50 hover:border-[#8b1a2a]/40'
                          }`}
                        >
                          <Banknote
                            className={`mb-2 ${paymentMethod === 'COD' ? 'text-[#8b1a2a]' : 'text-neutral-400'}`}
                            size={24}
                          />
                          <p className="font-bold text-sm uppercase text-brand-charcoal">Cash on Delivery</p>
                          <p className="text-[11px] text-brand-text-muted mt-1">Pay when you receive the order</p>
                        </button>
                      )}
                    </div>

                    {paymentMethod === 'RAZORPAY' ? (
                      <div className="bg-[#faf8f5] border border-brand-border/40 rounded-xl p-4 flex gap-3">
                        <Smartphone className="text-[#8b1a2a] shrink-0" size={22} />
                        <p className="text-xs text-brand-text-muted leading-relaxed">
                          You will be redirected to Razorpay to complete payment of{' '}
                          <strong className="text-brand-charcoal">{formatINR(grandTotal)}</strong>.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-900">
                        Place your order now. Pay <strong>{formatINR(grandTotal)}</strong> in cash to the
                        delivery partner.
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={paymentMethod === 'COD' ? handlePayWithCod : handlePayWithRazorpay}
                      disabled={payLoading}
                      className="w-full bg-[#8b1a2a] text-white py-4 rounded-full text-sm font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-[#6b1420] disabled:opacity-60"
                    >
                      {payLoading ? (
                        <>
                          <Loader2 size={18} className="animate-spin" /> Processing…
                        </>
                      ) : paymentMethod === 'COD' ? (
                        <>Place order · COD</>
                      ) : (
                        <>Pay {formatINR(grandTotal)} with Razorpay</>
                      )}
                    </button>
                  </div>
                )}

                <div className="flex justify-between pt-4 border-t border-brand-border/30">
                  {step === 'payment' ? (
                    <button
                      type="button"
                      onClick={() => setStep('shipping')}
                      className="text-xs uppercase font-bold text-brand-text-muted flex items-center gap-1"
                    >
                      <ArrowLeft size={12} /> Back
                    </button>
                  ) : (
                    <span />
                  )}
                  {step === 'shipping' && (
                    <button
                      type="submit"
                      className="bg-[#8b1a2a] text-white px-6 py-3 rounded-full text-xs font-bold uppercase flex items-center gap-2"
                    >
                      Continue <ArrowRight size={14} />
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-brand-border/40 p-5 sm:p-6 rounded-xl space-y-4 sticky top-24">
                <h3 className="font-display font-extrabold uppercase border-b pb-3">Bag Summary</h3>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {cart.map((item, idx) => {
                    const imageUrl = getProductImageUrl(item.product.images, 120);
                    return (
                      <div key={idx} className="flex gap-3 text-sm">
                        <div className="w-12 h-14 shrink-0 rounded border overflow-hidden bg-[#F3EFEA]">
                          {imageUrl && <img src={imageUrl} alt="" className="w-full h-full object-cover" />}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-bold text-xs uppercase line-clamp-2">{item.product.name}</p>
                          <p className="text-xs text-brand-text-muted">
                            {item.selectedSize} · Qty {item.quantity}
                          </p>
                        </div>
                        <span className="font-bold text-[#8b1a2a] shrink-0">
                          {formatINR(item.product.price * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="border-t border-neutral-100 pt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span>{formatINR(cartTotal)}</span>
                  </div>
                  {finalDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Discount</span>
                      <span>-{formatINR(finalDiscount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Shipping</span>
                    {shippingFee === 0 ? (
                      <span className="text-emerald-600 font-bold uppercase text-xs">Free</span>
                    ) : (
                      <span>{formatINR(shippingFee)}</span>
                    )}
                  </div>

                  {/* Promo Code Input Box */}
                  <div className="border-t border-neutral-100 pt-3 space-y-2">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        Promo Code
                      </label>
                      {activeCoupons && activeCoupons.length > 0 && !appliedCoupon && (
                        <select
                          onChange={async (e) => {
                            const val = e.target.value;
                            if (val) {
                              setCouponCode(val);
                              setCouponError('');
                              // Auto-trigger coupon application!
                              try {
                                const res = await applyCouponMutation.mutateAsync({
                                  code: val,
                                  subtotal: cartTotal,
                                });
                                setAppliedCoupon(res.coupon);
                                setCouponDiscount(res.discount);
                                showToast('Coupon code applied!', 'success');
                              } catch (err: unknown) {
                                const msg =
                                  (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
                                  'Invalid coupon code';
                                setCouponError(msg);
                                showToast(msg, 'error');
                              }
                            }
                          }}
                          className="text-[9px] font-bold uppercase px-2 py-1 rounded border border-neutral-200 bg-neutral-50/50 hover:bg-white text-neutral-600 focus:outline-none cursor-pointer tracking-wider"
                        >
                          <option value="">— View Available Offers —</option>
                          {activeCoupons.map((c) => {
                            const meetsMin = cartTotal >= c.minimumOrder;
                            const text = c.type === 'PERCENTAGE'
                              ? `${c.code} (${c.value}% OFF${Number(c.minimumOrder) > 0 ? ` · Min ₹${c.minimumOrder}` : ''})`
                              : `${c.code} (₹${c.value} OFF${Number(c.minimumOrder) > 0 ? ` · Min ₹${c.minimumOrder}` : ''})`;
                            return (
                              <option key={c.id} value={c.code} className={meetsMin ? '' : 'text-neutral-300'}>
                                {text} {!meetsMin ? '🔒' : '✅'}
                              </option>
                            );
                          })}
                        </select>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="e.g. FESTIVE150"
                        value={couponCode}
                        onChange={(e) => {
                          setCouponCode(e.target.value.toUpperCase());
                          setCouponError('');
                        }}
                        disabled={appliedCoupon != null}
                        className="flex-1 px-3 py-2 border border-neutral-200 rounded-lg text-xs font-mono uppercase tracking-wider focus:outline-none focus:border-[#8b1a2a] disabled:bg-neutral-100"
                      />
                      {appliedCoupon ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedCoupon(null);
                            setCouponDiscount(0);
                            setCouponCode('');
                          }}
                          className="bg-red-50 text-red-600 border border-red-200 px-3 py-2 rounded-lg text-xs font-bold uppercase hover:bg-red-100 transition-colors"
                        >
                          Remove
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleApplyCoupon}
                          disabled={applyCouponMutation.isPending || !couponCode.trim()}
                          className="bg-[#8b1a2a] text-white px-4 py-2 rounded-lg text-xs font-bold uppercase hover:bg-[#6b1420] disabled:opacity-50 transition-colors"
                        >
                          {applyCouponMutation.isPending ? '...' : 'Apply'}
                        </button>
                      )}
                    </div>
                    {couponError && <p className="text-red-600 text-[10px] font-semibold">{couponError}</p>}
                    {appliedCoupon && (
                      <p className="text-emerald-650 text-[10px] font-bold flex items-center gap-1.5">
                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        Code {appliedCoupon.code} applied! (-{formatINR(couponDiscount)})
                      </p>
                    )}
                  </div>

                  <div className="flex justify-between font-black text-[#8b1a2a] text-lg pt-2 border-t border-neutral-150">
                    <span>Total</span>
                    <span>{formatINR(grandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
