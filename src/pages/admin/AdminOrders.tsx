import React from 'react';
import { Loader2, Package } from 'lucide-react';
import { useAdminOrders, useUpdateOrderStatus } from '../../hooks/useOrders';
import { ORDER_STATUS_LABELS, type OrderRow, type OrderStatus } from '../../lib/orderTypes';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../lib/formatCurrency';

const FLOW: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

function nextStatus(current: string): OrderStatus | null {
  const idx = FLOW.indexOf(current as OrderStatus);
  if (idx === -1 || idx >= FLOW.length - 1) return null;
  return FLOW[idx + 1];
}

function getPaymentMethod(order: OrderRow): string {
  const method = order.payments?.[0]?.paymentMethod?.toUpperCase();
  if (method === 'COD') return 'COD';
  if (method === 'RAZORPAY') return 'Razorpay';
  return method || '—';
}

function paymentMethodLabel(method: string): string {
  if (method === 'COD') return 'Cash on Delivery';
  if (method === 'RAZORPAY') return 'Razorpay';
  return method;
}

function paymentStatusClass(status: string, method: string): string {
  if (status === 'SUCCESS') return 'bg-emerald-50 text-emerald-800 border-emerald-200';
  if (method === 'COD') return 'bg-blue-50 text-blue-800 border-blue-200';
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function paymentStatusLabel(status: string, method: string): string {
  if (status === 'SUCCESS') return 'Paid';
  if (method === 'COD') return 'COD · On delivery';
  return status;
}

function orderStatusClass(status: string): string {
  switch (status) {
    case 'PROCESSING':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'SHIPPED':
      return 'bg-violet-50 text-violet-800 border-violet-200';
    case 'DELIVERED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    default:
      return 'bg-neutral-100 text-neutral-700 border-neutral-200';
  }
}

export const AdminOrders: React.FC = () => {
  const { data: orders, isLoading, isError } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();
  const { showToast } = useToast();

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({ id: orderId, orderStatus: newStatus });
      showToast(
        `Order updated to ${ORDER_STATUS_LABELS[newStatus as OrderStatus] || newStatus}`,
        'success',
      );
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to update status';
      showToast(msg, 'error');
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 text-left font-display">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-neutral-900 uppercase tracking-tight">
            Orders
          </h1>
          <p className="text-xs text-neutral-500 mt-1">
            Manage fulfillment for Razorpay and Cash on Delivery (COD) orders.
          </p>
        </div>
        <div className="flex gap-2 text-[10px] font-bold uppercase tracking-wider">
          <span className="px-2.5 py-1 rounded-md bg-[#8b1a2a]/10 text-[#8b1a2a] border border-[#8b1a2a]/20">
            Razorpay
          </span>
          <span className="px-2.5 py-1 rounded-md bg-blue-50 text-blue-800 border border-blue-200">COD</span>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20 text-neutral-400 gap-2">
          <Loader2 className="animate-spin text-[#8b1a2a]" size={24} />
          <span className="text-sm">Loading orders…</span>
        </div>
      ) : isError ? (
        <div className="py-16 text-center border border-dashed border-red-200 bg-red-50 rounded-2xl">
          <p className="text-red-700 text-sm font-medium">Failed to load orders.</p>
        </div>
      ) : !orders?.length ? (
        <div className="text-center py-20 border border-dashed border-neutral-300 bg-white rounded-2xl">
          <Package size={40} className="mx-auto mb-3 text-neutral-300" />
          <p className="text-sm font-medium text-neutral-600">No orders yet.</p>
        </div>
      ) : (
        <div className="bg-white border border-neutral-200 shadow-sm rounded-2xl overflow-x-auto">
          <table className="w-full min-w-[800px] text-left border-collapse font-display">
            <thead>
              <tr className="bg-neutral-50 border-b border-neutral-200">
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Order
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Customer
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Total
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Method
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Payment
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Fulfillment
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Date
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400 text-right">
                  Update
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((order) => {
                const nxt = nextStatus(order.orderStatus);
                const payMethod = getPaymentMethod(order);
                const addr = order.shippingAddress as { email?: string };
                const customerEmail =
                  order.user?.email || addr?.email || '—';

                return (
                  <tr key={order.id} className="hover:bg-neutral-50/60 transition-colors">
                    <td className="px-6 py-4">
                      <p className="text-xs font-mono font-bold text-neutral-900">{order.orderNumber}</p>
                    </td>
                    <td className="px-6 py-4">
                      <p className="text-xs font-bold text-neutral-800">
                        {order.user?.name || 'Guest'}
                      </p>
                      <p className="text-[10px] text-neutral-500 truncate max-w-[180px]">
                        {customerEmail}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-xs font-bold text-[#8b1a2a]">
                      {formatINR(Number(order.total))}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                          payMethod === 'COD'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-[#8b1a2a]/10 text-[#8b1a2a] border-[#8b1a2a]/20'
                        }`}
                      >
                        {paymentMethodLabel(payMethod)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${paymentStatusClass(
                          order.paymentStatus,
                          payMethod,
                        )}`}
                      >
                        {paymentStatusLabel(order.paymentStatus, payMethod)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${orderStatusClass(
                          order.orderStatus,
                        )}`}
                      >
                        {ORDER_STATUS_LABELS[order.orderStatus as OrderStatus] || order.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-neutral-600">
                      {new Date(order.placedAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {nxt ? (
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) handleStatusChange(order.id, e.target.value);
                          }}
                          disabled={updateStatus.isPending}
                          className="bg-white border border-neutral-200 rounded-lg px-2 py-1.5 text-neutral-800 text-[10px] font-bold uppercase focus:outline-none focus:border-[#8b1a2a]"
                        >
                          <option value="">Change…</option>
                          <option value={nxt}>→ {ORDER_STATUS_LABELS[nxt]}</option>
                        </select>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-600 uppercase">Done</span>
                      )}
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
