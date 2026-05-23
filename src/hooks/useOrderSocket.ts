import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { connectOrderSocket, disconnectOrderSocket } from '../lib/socket';
import { useAuthStore } from '../store/useAuthStore';
import type { OrderRow } from '../lib/orderTypes';
import { ADMIN_ORDERS_KEY, MY_ORDERS_KEY } from './useOrders';

export function useOrderSocket() {
  const queryClient = useQueryClient();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isLoading = useAuthStore((s) => s.isLoading);
  const userId = useAuthStore((s) => s.user?.id);

  useEffect(() => {
    if (isLoading || !isAuthenticated || !userId) {
      disconnectOrderSocket();
      return;
    }

    const socket = connectOrderSocket();
    if (!socket) return;

    const onOrderUpdated = (payload: { order: OrderRow }) => {
      const order = payload.order;
      if (!order?.id) return;

      queryClient.setQueryData<OrderRow[]>(MY_ORDERS_KEY, (prev) => {
        if (!prev) return prev;
        const idx = prev.findIndex((o) => o.id === order.id);
        if (idx === -1) return prev;
        const next = [...prev];
        next[idx] = { ...next[idx], ...order };
        return next;
      });

      queryClient.setQueryData<OrderRow[]>(ADMIN_ORDERS_KEY, (prev) => {
        if (!prev) return prev;
        const idx = prev.findIndex((o) => o.id === order.id);
        if (idx === -1) return prev;
        const next = [...prev];
        next[idx] = { ...next[idx], ...order };
        return next;
      });

      queryClient.setQueryData(['orders', order.id], order);
    };

    socket.on('order:updated', onOrderUpdated);

    return () => {
      socket.off('order:updated', onOrderUpdated);
    };
  }, [isAuthenticated, isLoading, userId, queryClient]);
}
