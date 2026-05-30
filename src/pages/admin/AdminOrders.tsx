import React from 'react';
import { Loader2, Package, X, Mail, Phone, MapPin, CreditCard, Calendar, Truck, User } from 'lucide-react';
import { useAdminOrders, useUpdateOrderStatus } from '../../hooks/useOrders';
import { ORDER_STATUS_LABELS, type OrderRow, type OrderStatus } from '../../lib/orderTypes';
import { useToast } from '../../hooks/useToast';
import { formatINR } from '../../lib/formatCurrency';

const ALL_STATUSES: OrderStatus[] = ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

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
    case 'CANCELLED':
      return 'bg-red-50 text-red-800 border-red-200';
    default:
      return 'bg-neutral-100 text-neutral-700 border-neutral-200';
  }
}

export const AdminOrders: React.FC = () => {
  const { data: orders, isLoading, isError } = useAdminOrders();
  const updateStatus = useUpdateOrderStatus();
  const { showToast } = useToast();
  const [selectedOrder, setSelectedOrder] = React.useState<OrderRow | null>(null);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({ id: orderId, orderStatus: newStatus });
      showToast(
        `Order updated to ${ORDER_STATUS_LABELS[newStatus as OrderStatus] || newStatus}`,
        'success',
      );
      // Update selectedOrder if it is currently open
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, orderStatus: newStatus as OrderStatus } : null));
      }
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
          <table className="w-full min-w-[900px] text-left border-collapse font-display">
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
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  Update Status
                </th>
                <th className="px-6 py-4 text-[10px] font-bold uppercase tracking-wider text-neutral-400 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((order) => {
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
                    <td className="px-6 py-4">
                      {order.orderStatus === 'DELIVERED' || order.orderStatus === 'CANCELLED' ? (
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${
                          order.orderStatus === 'DELIVERED' ? 'text-emerald-600' : 'text-red-650'
                        }`}>
                          Terminal status
                        </span>
                      ) : (
                        <select
                          value={order.orderStatus}
                          onChange={(e) => {
                            if (e.target.value && e.target.value !== order.orderStatus) {
                              handleStatusChange(order.id, e.target.value);
                            }
                          }}
                          disabled={updateStatus.isPending}
                          className="bg-white border border-neutral-200 rounded-lg px-2.5 py-1.5 text-neutral-800 text-[10px] font-bold uppercase focus:outline-none focus:border-[#8b1a2a] shadow-sm hover:border-neutral-300 transition-colors"
                        >
                          {ALL_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {ORDER_STATUS_LABELS[status] || status}
                            </option>
                          ))}
                        </select>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="text-[10px] font-bold text-[#8b1a2a] hover:text-white bg-[#8b1a2a]/5 hover:bg-[#8b1a2a] px-3 py-1.5 rounded-lg border border-[#8b1a2a]/10 hover:border-[#8b1a2a] transition-all uppercase tracking-wider shadow-sm"
                      >
                        View Details
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Slide-out Order Details Drawer */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
          <div className="absolute inset-0 overflow-hidden">
            {/* Background backdrop overlay */}
            <div 
              className="absolute inset-0 bg-neutral-900/60 backdrop-blur-sm transition-opacity duration-300 ease-out" 
              onClick={() => setSelectedOrder(null)}
            />

            <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10 sm:pl-16">
              <div className="pointer-events-auto w-screen max-w-2xl transform transition duration-300 ease-in-out">
                <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-neutral-200">
                  {/* Header */}
                  <div className="px-6 py-6 bg-neutral-50 border-b border-neutral-100 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-extrabold text-neutral-900 tracking-tight uppercase">Order Details</h2>
                      <p className="text-xs text-neutral-500 font-mono mt-0.5">{selectedOrder.orderNumber}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(null)}
                      className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-600 focus:outline-none transition-colors border border-neutral-200 bg-white shadow-sm"
                    >
                      <span className="sr-only">Close panel</span>
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  {/* Content Body */}
                  <div className="flex-1 divide-y divide-neutral-100 px-6 py-4 space-y-6">
                    
                    {/* Section 1: Quick Status Info */}
                    <div className="grid grid-cols-2 gap-4 py-2 border-none">
                      <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-left">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Status</span>
                        <span className={`inline-flex px-2.5 py-0.5 rounded text-[10px] font-bold uppercase border ${orderStatusClass(selectedOrder.orderStatus)}`}>
                          {ORDER_STATUS_LABELS[selectedOrder.orderStatus as OrderStatus] || selectedOrder.orderStatus}
                        </span>
                      </div>
                      <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-left">
                        <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block mb-1">Placed At</span>
                        <span className="text-xs font-bold text-neutral-805 flex items-center gap-1.5">
                          <Calendar size={13} className="text-neutral-400" />
                          {new Date(selectedOrder.placedAt).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Section 2: Customer Profile */}
                    <div className="py-4 space-y-3">
                      <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
                        <User size={14} className="text-[#8b1a2a]" /> Customer Information
                      </h3>
                      <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left font-display">
                        <div>
                          <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Full Name</span>
                          <span className="text-xs font-bold text-neutral-800">{selectedOrder.user?.name || 'Guest Customer'}</span>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Email Address</span>
                          <a href={`mailto:${selectedOrder.user?.email || (selectedOrder.shippingAddress as any)?.email}`} className="text-xs font-medium text-[#8b1a2a] hover:underline flex items-center gap-1 mt-0.5">
                            <Mail size={12} />
                            <span className="truncate max-w-[150px]">{selectedOrder.user?.email || (selectedOrder.shippingAddress as any)?.email || '—'}</span>
                          </a>
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-neutral-400 uppercase tracking-wider block">Phone Number</span>
                          <span className="text-xs font-bold text-neutral-850 flex items-center gap-1 mt-0.5">
                            <Phone size={12} className="text-neutral-400" />
                            {selectedOrder.user?.phone || (selectedOrder.shippingAddress as any)?.phone || '—'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Section 3: Shipping & Billing Addresses */}
                    <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                      {/* Shipping */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
                          <MapPin size={14} className="text-[#8b1a2a]" /> Shipping Address
                        </h3>
                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-xs text-neutral-700 leading-relaxed min-h-[120px]">
                          {(() => {
                            const addr = selectedOrder.shippingAddress as any;
                            if (!addr) return <span className="text-neutral-400">No Address Provided</span>;
                            return (
                              <>
                                <p className="font-bold text-neutral-900 mb-1">{addr.firstName} {addr.lastName || addr.fullName}</p>
                                <p>{addr.addressLine1 || addr.address}</p>
                                {(addr.addressLine2 || addr.apartment) && <p>{addr.addressLine2 || addr.apartment}</p>}
                                <p>{addr.city}, {addr.state} - {addr.pincode || addr.postalCode}</p>
                                <p className="text-[10px] text-neutral-450 mt-1 uppercase font-bold">{addr.country || 'India'}</p>
                                {addr.phone && <p className="text-[10px] text-neutral-500 mt-1">📞 {addr.phone}</p>}
                              </>
                            );
                          })()}
                        </div>
                      </div>

                      {/* Billing */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
                          <CreditCard size={14} className="text-[#8b1a2a]" /> Billing Address
                        </h3>
                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-xs text-neutral-700 leading-relaxed min-h-[120px]">
                          {(() => {
                            const addr = selectedOrder.billingAddress as any || selectedOrder.shippingAddress as any;
                            if (!addr) return <span className="text-neutral-400">No Address Provided</span>;
                            return (
                              <>
                                <p className="font-bold text-neutral-900 mb-1">{addr.firstName} {addr.lastName || addr.fullName}</p>
                                <p>{addr.addressLine1 || addr.address}</p>
                                {(addr.addressLine2 || addr.apartment) && <p>{addr.addressLine2 || addr.apartment}</p>}
                                <p>{addr.city}, {addr.state} - {addr.pincode || addr.postalCode}</p>
                                <p className="text-[10px] text-neutral-450 mt-1 uppercase font-bold">{addr.country || 'India'}</p>
                              </>
                            );
                          })()}
                        </div>
                      </div>
                    </div>

                    {/* Section 4: Purchased Items */}
                    <div className="py-4 space-y-3 text-left">
                      <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
                        <Package size={14} className="text-[#8b1a2a]" /> Order Items List ({selectedOrder.items?.length || 0})
                      </h3>
                      <div className="space-y-3">
                        {selectedOrder.items?.map((item) => (
                          <div key={item.id} className="flex items-center gap-4 bg-neutral-50 p-3 rounded-xl border border-neutral-100 hover:border-neutral-200 transition-colors">
                            <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
                              {item.image ? (
                                <img src={item.image} alt={item.productName} className="h-full w-full object-cover object-center" />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center bg-neutral-100 text-neutral-400">
                                  <Package size={20} />
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-bold text-neutral-900 truncate">{item.productName}</h4>
                              <p className="text-[10px] text-neutral-500 font-mono mt-0.5">SKU: {item.sku}</p>
                              
                              <div className="flex items-center gap-2 mt-1">
                                <span className="inline-flex px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[9px] font-bold">
                                  Qty: {item.quantity}
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-bold text-neutral-900">{formatINR(Number(item.price))}</p>
                              <p className="text-[10px] text-neutral-500 mt-0.5">Total: {formatINR(Number(item.price) * item.quantity)}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Section 5: Order Breakdown & Payment Log */}
                    <div className="py-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left">
                      {/* Payment log */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider flex items-center gap-2">
                          <Truck size={14} className="text-[#8b1a2a]" /> Payment & Dispatch Log
                        </h3>
                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-xs space-y-2">
                          <div className="flex justify-between">
                            <span className="text-neutral-500">Method:</span>
                            <span className="font-bold text-neutral-800">{paymentMethodLabel(getPaymentMethod(selectedOrder))}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-neutral-500">Payment Status:</span>
                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${paymentStatusClass(selectedOrder.paymentStatus, getPaymentMethod(selectedOrder))}`}>
                              {paymentStatusLabel(selectedOrder.paymentStatus, getPaymentMethod(selectedOrder))}
                            </span>
                          </div>
                          {selectedOrder.payments?.[0]?.razorpayOrderId && (
                            <div className="flex flex-col pt-1 border-t border-neutral-100">
                              <span className="text-[9px] text-neutral-400 uppercase font-bold">Razorpay Order ID</span>
                              <span className="font-mono text-[10px] text-neutral-700">{selectedOrder.payments[0].razorpayOrderId}</span>
                            </div>
                          )}
                          {selectedOrder.payments?.[0]?.razorpayPaymentId && (
                            <div className="flex flex-col mt-1">
                              <span className="text-[9px] text-neutral-400 uppercase font-bold">Razorpay Payment ID</span>
                              <span className="font-mono text-[10px] text-neutral-700">{selectedOrder.payments[0].razorpayPaymentId}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Amount breakdown */}
                      <div className="space-y-2">
                        <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider">Amount Breakdown</h3>
                        <div className="bg-[#8b1a2a]/5 p-4 rounded-xl border border-[#8b1a2a]/10 text-xs space-y-2.5">
                          <div className="flex justify-between text-neutral-600">
                            <span>Subtotal:</span>
                            <span>{formatINR(Number(selectedOrder.subtotal))}</span>
                          </div>
                          {Number(selectedOrder.discount) > 0 && (
                            <div className="flex justify-between text-emerald-600">
                              <span>Discount Coupon:</span>
                              <span>-{formatINR(Number(selectedOrder.discount))}</span>
                            </div>
                          )}
                          <div className="flex justify-between text-neutral-600">
                            <span>Delivery Fee:</span>
                            <span>{Number(selectedOrder.shipping) === 0 ? 'FREE' : formatINR(Number(selectedOrder.shipping))}</span>
                          </div>
                          {Number(selectedOrder.tax) > 0 && (
                            <div className="flex justify-between text-neutral-600">
                              <span>GST / Taxes:</span>
                              <span>{formatINR(Number(selectedOrder.tax))}</span>
                            </div>
                          )}
                          <div className="flex justify-between border-t border-[#8b1a2a]/20 pt-2 text-sm font-black text-neutral-900">
                            <span>Grand Total:</span>
                            <span className="text-[#8b1a2a]">{formatINR(Number(selectedOrder.total))}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Notes */}
                    {selectedOrder.notes && (
                      <div className="py-4 space-y-2 text-left">
                        <h3 className="text-xs font-extrabold text-neutral-900 uppercase tracking-wider">Customer Order Note</h3>
                        <div className="bg-neutral-50 p-4 rounded-xl border border-neutral-100 text-xs text-neutral-700 leading-relaxed italic">
                          "{selectedOrder.notes}"
                        </div>
                      </div>
                    )}

                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
