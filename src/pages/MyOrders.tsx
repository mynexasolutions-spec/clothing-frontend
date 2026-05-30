import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import { PageShell } from '../components/PageShell';
import { PageHeader } from '../components/PageHeader';
import { useMyOrders, useCancelOrder } from '../hooks/useOrders';
import { ORDER_STATUS_LABELS, type OrderRow } from '../lib/orderTypes';
import { getProductImageUrl } from '../lib/optimizeImage';
import { formatINR } from '../lib/formatCurrency';
import { OrdersSkeleton } from '../components/ui/skeleton';
import { useToast } from '../hooks/useToast';

function statusBadge(status: string) {
  const map: Record<string, string> = {
    PENDING: 'bg-amber-100 text-amber-800 border-amber-200',
    PROCESSING: 'bg-blue-100 text-blue-800 border-blue-200',
    SHIPPED: 'bg-purple-100 text-purple-800 border-purple-200',
    DELIVERED: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    CANCELLED: 'bg-red-100 text-red-800 border-red-200',
    SUCCESS: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    FAILED: 'bg-red-100 text-red-800 border-red-200',
  };
  return map[status] || 'bg-neutral-100 text-neutral-700 border-neutral-200';
}

function OrderDetailPanel({ order, onClose }: { order: OrderRow; onClose: () => void }) {
  const addr = order.shippingAddress as Record<string, string>;
  const cancelOrder = useCancelOrder();
  const { showToast } = useToast();

  const handleCancel = async () => {
    if (window.confirm('Are you sure you want to cancel this order? This action cannot be undone.')) {
      try {
        await cancelOrder.mutateAsync(order.id);
        showToast('Order cancelled successfully', 'success');
        onClose();
      } catch (err: any) {
        const msg = err.response?.data?.message || 'Failed to cancel order';
        showToast(msg, 'error');
      }
    }
  };

  return (
    <div className="mt-4 p-4 sm:p-5 rounded-xl border border-brand-border/40 bg-[#faf8f5] space-y-4 text-sm text-left">
      <div className="flex justify-between items-start">
        <h3 className="font-display font-extrabold uppercase text-[#8b1a2a]">Order Details</h3>
        <button type="button" onClick={onClose} className="text-xs font-bold uppercase text-brand-text-muted">
          Close
        </button>
      </div>
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div>
          <p className="text-brand-text-muted uppercase tracking-wider text-[10px]">Payment</p>
          <span className={`inline-block mt-1 px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${statusBadge(order.paymentStatus)}`}>
            {order.paymentStatus}
          </span>
        </div>
        <div>
          <p className="text-brand-text-muted uppercase tracking-wider text-[10px]">Order status</p>
          <span className={`inline-block mt-1 px-2 py-0.5 rounded border text-[10px] font-bold uppercase ${statusBadge(order.orderStatus)}`}>
            {ORDER_STATUS_LABELS[order.orderStatus as keyof typeof ORDER_STATUS_LABELS] || order.orderStatus}
          </span>
        </div>
      </div>
      <div>
        <p className="text-brand-text-muted uppercase tracking-wider text-[10px] mb-1">Shipping</p>
        <p className="text-brand-charcoal">
          {addr.firstName || addr.fullName} {addr.lastName || ''}
          <br />
          {addr.addressLine1 || addr.address}
          {(addr.addressLine2 || addr.apartment) ? `, ${addr.addressLine2 || addr.apartment}` : ''}
          <br />
          {addr.city}, {addr.pincode || addr.postalCode}
          <br />
          {addr.email}
        </p>
      </div>
      <ul className="space-y-2 border-t border-brand-border/30 pt-3">
        {order.items.map((item) => {
          const img = getProductImageUrl(item.image ? [item.image] : []);
          return (
            <li key={item.id} className="flex gap-3">
              <div className="w-12 h-14 shrink-0 rounded border bg-[#F3EFEA] overflow-hidden">
                {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-brand-charcoal uppercase text-xs">{item.productName}</p>
                <p className="text-brand-text-muted text-xs">
                  Qty {item.quantity} · {formatINR(Number(item.price))}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
      {order.orderStatus === 'PENDING' && (
        <div className="border-t border-brand-border/30 pt-4 flex justify-end">
          <button
            type="button"
            onClick={handleCancel}
            disabled={cancelOrder.isPending}
            className="w-full sm:w-auto text-center justify-center bg-red-50 hover:bg-red-100 text-red-700 px-5 py-2.5 rounded-full border border-red-200 font-bold text-xs uppercase tracking-wider transition-colors shadow-sm"
          >
            {cancelOrder.isPending ? 'Cancelling Order…' : 'Cancel Order'}
          </button>
        </div>
      )}
    </div>
  );
}


export const MyOrders: React.FC = () => {
  const { data: orders, isLoading, isError, refetch, isFetching } = useMyOrders();
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <PageShell>
      <PageHeader
        eyebrow="Your Account"
        title="My Orders"
        subtitle="Track payment and delivery status. Status updates appear instantly."
        trailing={
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="text-xs font-bold uppercase text-[#8b1a2a] border border-[#8b1a2a]/30 px-3 py-2 rounded-full hover:bg-[#8b1a2a]/5 disabled:opacity-50"
          >
            {isFetching ? 'Refreshing…' : 'Refresh'}
          </button>
        }
      />

      {isLoading ? (
        <OrdersSkeleton />
      ) : isError ? (
        <p className="text-center text-red-600 py-12">Could not load orders. Please sign in and try again.</p>
      ) : !orders?.length ? (
        <div className="text-center py-16 space-y-4 max-w-md mx-auto">
          <Package size={48} className="mx-auto text-[#d4af37]" />
          <h2 className="font-display text-xl font-extrabold uppercase">No orders yet</h2>
          <p className="text-sm text-brand-text-muted">When you complete a purchase, your orders will appear here.</p>
          <Link
            to="/shop"
            className="inline-block bg-[#8b1a2a] text-white px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-full"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="bg-white border border-brand-border/30 rounded-xl p-4 sm:p-5 shadow-sm"
            >
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-widest text-[#d4af37] font-bold">Order</p>
                  <p className="font-display font-extrabold text-brand-charcoal">{order.orderNumber}</p>
                  <p className="text-xs text-brand-text-muted mt-1">
                    {new Date(order.placedAt || order.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`px-2 py-1 rounded border text-[10px] font-bold uppercase ${statusBadge(order.paymentStatus)}`}>
                    Pay: {order.paymentStatus}
                  </span>
                  <span className={`px-2 py-1 rounded border text-[10px] font-bold uppercase ${statusBadge(order.orderStatus)}`}>
                    {ORDER_STATUS_LABELS[order.orderStatus as keyof typeof ORDER_STATUS_LABELS] || order.orderStatus}
                  </span>
                  <span className="font-display font-black text-[#8b1a2a] text-lg sm:ml-2">
                    {formatINR(Number(order.total))}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                {order.items.map((item) => {
                  const img = getProductImageUrl(item.image ? [item.image] : []);
                  return (
                    <div key={item.id} className="flex gap-2 shrink-0 w-40 sm:w-48">
                      <div className="w-14 h-16 rounded-lg border bg-[#F3EFEA] overflow-hidden shrink-0">
                        {img ? (
                          <img src={img} alt={item.productName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[8px] text-brand-text-muted">
                            No img
                          </div>
                        )}
                      </div>
                      <div className="min-w-0 text-xs">
                        <p className="font-bold uppercase line-clamp-2">{item.productName}</p>
                        <p className="text-brand-text-muted">Qty {item.quantity}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
                className="mt-3 flex items-center gap-1 text-xs font-bold uppercase text-[#8b1a2a] hover:underline"
              >
                View Details <ChevronRight size={14} className={expandedId === order.id ? 'rotate-90' : ''} />
              </button>

              {expandedId === order.id && <OrderDetailPanel order={order} onClose={() => setExpandedId(null)} />}
            </article>
          ))}
        </div>
      )}
    </PageShell>
  );
};
