import React, { useEffect, useState } from 'react';
import { useSettings, useSettingsMutation } from '../../hooks/useSettings';
import { Loader2, Save, CreditCard, Truck, AlertCircle } from 'lucide-react';

export const AdminSettings: React.FC = () => {
  const { data: currentSettings, isLoading, isError } = useSettings();
  const updateSettings = useSettingsMutation();

  const [codAllowed, setCodAllowed] = useState(true);
  const [threshold, setThreshold] = useState('1500');
  const [shippingCost, setShippingCost] = useState('100');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (currentSettings) {
      setCodAllowed(currentSettings.cod_allowed === 'true');
      setThreshold(currentSettings.free_shipping_threshold || '1500');
      setShippingCost(currentSettings.shipping_charge || '100');
    }
  }, [currentSettings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');

    try {
      await updateSettings.mutateAsync({
        cod_allowed: codAllowed ? 'true' : 'false',
        free_shipping_threshold: threshold,
        shipping_charge: shippingCost,
      });
      setSuccessMsg('Settings updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      alert('Failed to update settings');
    }
  };

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-neutral-400 gap-2">
        <Loader2 className="animate-spin text-[#8b1a2a]" size={28} />
        <p className="text-xs font-bold uppercase tracking-wider text-neutral-500">Loading system settings...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="py-20 text-center text-red-600 space-y-2">
        <AlertCircle className="mx-auto" size={32} />
        <p className="text-sm font-bold">Failed to load system settings.</p>
        <p className="text-xs text-neutral-500">Please make sure the backend is active and try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6 sm:space-y-8 text-left font-display">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 uppercase tracking-tight">
          System Settings
        </h1>
        <p className="text-xs text-neutral-500 mt-1">
          Configure payment policies, delivery rates, and checkout rules.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {successMsg && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-semibold flex items-center gap-2">
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            {successMsg}
          </div>
        )}

        <div className="bg-white border border-neutral-200 rounded-2xl shadow-sm overflow-hidden">
          {/* Card Section 1: Payment Method */}
          <div className="p-6 border-b border-neutral-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center shrink-0">
                <CreditCard size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-800">
                  Payment Methods Configuration
                </h3>
                <p className="text-[10px] text-neutral-400">Control enabled gateways on storefront</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 rounded-xl bg-neutral-50 border border-neutral-150">
              <div className="space-y-0.5 text-left pr-4">
                <span className="text-xs font-bold text-neutral-800 uppercase block">Cash on Delivery (COD)</span>
                <span className="text-[10px] text-neutral-400 block max-w-md">
                  Enable this option to allow customers to order without upfront online payments. If disabled, only Razorpay online checkouts will be allowed.
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={codAllowed}
                  onChange={(e) => setCodAllowed(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-neutral-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8b1a2a]"></div>
              </label>
            </div>
          </div>

          {/* Card Section 2: Shipping charges */}
          <div className="p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
                <Truck size={16} />
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-neutral-800">
                  Delivery & Shipping Rates
                </h3>
                <p className="text-[10px] text-neutral-400">Configure thresholds for complimentary delivery</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Free Shipping Minimum Order Limit (₹)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs text-neutral-400 font-bold">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="e.g. 1500"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    className="w-full pl-7 pr-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                  />
                </div>
                <span className="text-[9px] text-neutral-400">
                  Orders equal or greater than this total qualify for free delivery.
                </span>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Standard Delivery Fee (₹)
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs text-neutral-400 font-bold">
                    ₹
                  </span>
                  <input
                    type="number"
                    min={0}
                    required
                    placeholder="e.g. 100"
                    value={shippingCost}
                    onChange={(e) => setShippingCost(e.target.value)}
                    className="w-full pl-7 pr-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                  />
                </div>
                <span className="text-[9px] text-neutral-400">
                  Flat delivery fee charged if the order total is below the threshold.
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={updateSettings.isPending}
            className="flex items-center justify-center gap-2 bg-[#8b1a2a] text-white px-6 py-3 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420] transition-colors w-full sm:w-auto disabled:opacity-60 shadow-sm"
          >
            {updateSettings.isPending ? (
              <Loader2 className="animate-spin" size={14} />
            ) : (
              <Save size={14} />
            )}
            {updateSettings.isPending ? 'Saving configuration…' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
