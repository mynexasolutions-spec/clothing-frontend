import React, { useState } from 'react';
import { useCouponsAdmin, useCouponMutations } from '../../hooks/useCoupons';
import { Plus, Trash2, Edit2, Loader2, Ticket, Calendar } from 'lucide-react';
import type { Coupon } from '../../lib/api';

const emptyForm = {
  code: '',
  type: 'PERCENTAGE',
  value: '',
  minimumOrder: '0',
  maximumDiscount: '',
  usageLimit: '',
  startDate: new Date().toISOString().split('T')[0],
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
  status: true,
};

export const AdminCoupons: React.FC = () => {
  const { data: coupons, isLoading } = useCouponsAdmin();
  const { create, update, remove } = useCouponMutations();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [form, setForm] = useState(emptyForm);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingCoupon(null);
    setIsFormOpen(false);
  };

  const handleEditClick = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setForm({
      code: coupon.code,
      type: coupon.type,
      value: String(coupon.value),
      minimumOrder: String(coupon.minimumOrder),
      maximumDiscount: coupon.maximumDiscount != null ? String(coupon.maximumDiscount) : '',
      usageLimit: coupon.usageLimit != null ? String(coupon.usageLimit) : '',
      startDate: new Date(coupon.startDate).toISOString().split('T')[0],
      endDate: new Date(coupon.endDate).toISOString().split('T')[0],
      status: coupon.status,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim() || !form.value || !form.startDate || !form.endDate) return;

    const payload = {
      code: form.code.trim().toUpperCase(),
      type: form.type as 'PERCENTAGE' | 'FIXED',
      value: Number(form.value),
      minimumOrder: Number(form.minimumOrder) || 0,
      maximumDiscount: form.maximumDiscount.trim() ? Number(form.maximumDiscount) : null,
      usageLimit: form.usageLimit.trim() ? Number(form.usageLimit) : null,
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      status: form.status,
    };

    try {
      if (editingCoupon) {
        await update.mutateAsync({ id: editingCoupon.id, payload });
      } else {
        await create.mutateAsync(payload);
      }
      resetForm();
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'response' in err
          ? (err as { response?: { data?: { message?: string } } }).response?.data?.message
          : 'Failed to save coupon';
      alert(message || 'Failed to save coupon');
    }
  };

  const pending = create.isPending || update.isPending;

  return (
    <div className="space-y-6 sm:space-y-8 text-left font-display">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 uppercase tracking-tight">
            Manage Coupons
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Configure promotional coupon codes with flat discounts, spends, caps, and dates.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            resetForm();
            setIsFormOpen(true);
          }}
          className="flex items-center justify-center gap-2 bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420] transition-colors w-full sm:w-auto shadow-sm"
        >
          <Plus size={16} />
          Create Coupon
        </button>
      </div>

      {isFormOpen && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4 overflow-hidden font-display">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[min(90vh,100dvh)] shadow-2xl border border-neutral-100 flex flex-col min-h-0">
            <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between shrink-0">
              <h3 className="font-display text-lg font-extrabold uppercase text-neutral-900 tracking-tight flex items-center gap-2">
                <Ticket size={20} className="text-[#8b1a2a]" />
                {editingCoupon ? 'Edit Coupon' : 'Create Coupon'}
              </h3>
              <button
                type="button"
                onClick={resetForm}
                className="text-neutral-400 hover:text-neutral-600 font-bold text-xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              <div
                data-lenis-prevent
                className="p-6 flex-1 min-h-0 overflow-y-auto overscroll-contain space-y-4"
              >
                {/* Visual Live Preview Badge */}
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200/80 flex items-center gap-3">
                  <div className="size-12 rounded-lg bg-[#8b1a2a]/10 text-[#8b1a2a] flex items-center justify-center shrink-0 border border-[#8b1a2a]/10">
                    <Ticket size={24} />
                  </div>
                  <div className="min-w-0 text-left">
                    <span className="text-xs font-mono font-bold text-neutral-800 tracking-wider uppercase block">
                      {form.code.trim() || 'COUPON_CODE'}
                    </span>
                    <span className="text-[10px] text-neutral-500 block">
                      {form.type === 'PERCENTAGE'
                        ? `${form.value || '0'}% OFF discount`
                        : `₹${form.value || '0'} OFF flat discount`}
                      {Number(form.minimumOrder) > 0 && ` on minimum order of ₹${form.minimumOrder}`}
                      {form.type === 'PERCENTAGE' && form.maximumDiscount.trim() && `, max discount capped at ₹${form.maximumDiscount}`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 sm:col-span-2">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Coupon Code *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. WELCOME10, SAVE150"
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] font-mono tracking-wider"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Discount Type *
                    </label>
                    <select
                      value={form.type}
                      onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] bg-white font-display"
                    >
                      <option value="PERCENTAGE">PERCENTAGE (%)</option>
                      <option value="FIXED">FIXED AMOUNT (₹)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Discount Value *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      placeholder={form.type === 'PERCENTAGE' ? 'e.g. 15' : 'e.g. 100'}
                      value={form.value}
                      onChange={(e) => setForm({ ...form, value: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Minimum Order Value (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={form.minimumOrder}
                      onChange={(e) => setForm({ ...form, minimumOrder: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className={`text-[10px] font-bold uppercase tracking-wider text-neutral-400 ${form.type === 'FIXED' ? 'opacity-40' : ''}`}>
                      Maximum Discount Cap (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      placeholder="e.g. 500"
                      disabled={form.type === 'FIXED'}
                      value={form.maximumDiscount}
                      onChange={(e) => setForm({ ...form, maximumDiscount: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a] disabled:bg-neutral-100 disabled:opacity-50"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Start Validity Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      End Expiration Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={form.endDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Global Usage Limit
                    </label>
                    <input
                      type="number"
                      min={1}
                      placeholder="Unlimited if empty"
                      value={form.usageLimit}
                      onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                      className="w-full px-4 py-2.5 text-sm rounded-lg border border-neutral-200 focus:outline-none focus:border-[#8b1a2a]"
                    />
                  </div>

                  <div className="flex items-center gap-2 pt-6">
                    <input
                      type="checkbox"
                      id="couponStatus"
                      checked={form.status}
                      onChange={(e) => setForm({ ...form, status: e.target.checked })}
                      className="rounded border-neutral-300 text-[#8b1a2a]"
                    />
                    <label htmlFor="couponStatus" className="text-xs font-bold uppercase text-neutral-700 cursor-pointer">
                      Enable & Make Active
                    </label>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-neutral-100 flex justify-end gap-3 shrink-0 bg-neutral-50/50">
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-500 hover:bg-neutral-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="bg-[#8b1a2a] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#6b1420] transition-colors flex items-center gap-2"
                >
                  {pending && <Loader2 className="animate-spin" size={14} />}
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="py-20 flex items-center justify-center text-neutral-400 gap-2">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={20} /> Loading coupon rules...
        </div>
      ) : !coupons || coupons.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-neutral-300 bg-white rounded-2xl">
          <Ticket className="mx-auto text-neutral-300 mb-3" size={32} />
          <p className="text-sm font-medium text-neutral-600">No coupon codes yet</p>
          <p className="text-xs text-neutral-400 mt-1">Create your first promo code to boost boutique sales.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 shadow-sm rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[720px] text-left border-collapse font-display">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Coupon Code
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Discount Value
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Min Spend
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Validity Dates
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Status
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {coupons.map((coupon) => {
                const now = new Date();
                const expired = now > new Date(coupon.endDate);
                const active = coupon.status && !expired;

                return (
                  <tr key={coupon.id} className="hover:bg-neutral-50/55 transition-colors">
                    <td className="px-6 py-4">
                      <span className="text-xs font-mono font-bold text-neutral-800 tracking-wider bg-neutral-100 border border-neutral-200 px-2 py-1 rounded">
                        {coupon.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-[#8b1a2a]">
                      {coupon.type === 'PERCENTAGE'
                        ? `${coupon.value}% OFF`
                        : `₹${coupon.value} OFF`}
                      {coupon.maximumDiscount && (
                        <span className="text-[10px] text-neutral-400 font-normal block mt-0.5">
                          Up to ₹{coupon.maximumDiscount}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-600 font-semibold">
                      ₹{coupon.minimumOrder.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-500">
                      <div className="flex items-center gap-1.5">
                        <Calendar size={13} className="text-neutral-400 shrink-0" />
                        <span>
                          {new Date(coupon.startDate).toLocaleDateString('en-OM', { day: 'numeric', month: 'short' })} — {new Date(coupon.endDate).toLocaleDateString('en-OM', { day: 'numeric', month: 'short', year: '2-digit' })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded border inline-flex items-center gap-1 ${
                          active
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : expired
                            ? 'bg-orange-50 text-orange-800 border-orange-200'
                            : 'bg-neutral-50 text-neutral-500 border-neutral-200'
                        }`}
                      >
                        <span className={`size-1.5 rounded-full ${active ? 'bg-emerald-500' : expired ? 'bg-orange-400' : 'bg-neutral-400'}`} />
                        {active ? 'Active' : expired ? 'Expired' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleEditClick(coupon)}
                        className="p-2 text-neutral-400 hover:text-neutral-800 transition-colors inline-block"
                        title="Edit"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          if (confirm(`Delete coupon "${coupon.code}"?`)) {
                            try {
                              await remove.mutateAsync(coupon.id);
                            } catch (err) {
                              alert('Failed to delete coupon');
                            }
                          }
                        }}
                        className="p-2 text-neutral-400 hover:text-red-600 transition-colors inline-block"
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
