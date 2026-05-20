import { create } from 'zustand';
import { api } from '../lib/api';
import type { Product } from '../data/products';
import { useAuthStore } from './useAuthStore';

export interface CartItem {
  id?: string; // Database CartItem UUID (if sync'd)
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: { name: string; hex: string };
}

interface CartState {
  cart: CartItem[];
  sessionId: string;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  initializeSession: () => void;
  fetchCart: () => Promise<void>;
  addToCart: (product: Product, quantity: number, size: string, color: { name: string; hex: string }) => Promise<void>;
  removeFromCart: (productId: string, size: string, colorName: string, cartItemId?: string) => Promise<void>;
  updateCartQuantity: (productId: string, size: string, colorName: string, quantity: number, cartItemId?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  syncLocalCart: () => Promise<void>;
  getCartTotal: () => number;
  getCartCount: () => number;
}

// Generate secure simple UUID-like string for guest sessions
const getOrGenerateSessionId = () => {
  let id = localStorage.getItem('aura_session_id');
  if (!id) {
    id = 'guest_' + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    localStorage.setItem('aura_session_id', id);
  }
  return id;
};

export const useCartStore = create<CartState>((set, get) => ({
  cart: (() => {
    try {
      const saved = localStorage.getItem('aura_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  })(),
  sessionId: '',
  isCartOpen: false,

  setIsCartOpen: (open) => set({ isCartOpen: open }),

  initializeSession: () => {
    const sId = getOrGenerateSessionId();
    set({ sessionId: sId });
  },

  getCartTotal: () => {
    return get().cart.reduce((total, item) => total + item.product.price * item.quantity, 0);
  },

  getCartCount: () => {
    return get().cart.reduce((count, item) => count + item.quantity, 0);
  },

  fetchCart: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    const sId = get().sessionId || getOrGenerateSessionId();
    
    if (isAuthenticated) {
      try {
        const { data } = await api.get(`/cart?sessionId=${sId}`);
        const apiCart = data.data?.cart;
        if (apiCart && apiCart.items) {
          const mappedItems: CartItem[] = apiCart.items.map((item: any) => {
            // Map backend product representation back to our UI structure
            const dbProduct = item.product;
            const mappedProduct: Product = {
              id: dbProduct.id,
              name: dbProduct.name,
              price: Number(dbProduct.salePrice || dbProduct.mrp),
              category: (dbProduct.category?.name?.toLowerCase() || 'women') as any,
              images: dbProduct.images?.map((img: any) => img.imageUrl) || [],
              sizes: dbProduct.sizes || ['S', 'M', 'L'],
              colors: dbProduct.colors || [{ name: 'Default', hex: '#000000' }],
              description: dbProduct.shortDescription || dbProduct.name,
              details: [dbProduct.longDescription || ''],
              rating: 5.0,
              reviews: 0
            };

            // Map variant info if available
            let size = 'M';
            let color = { name: 'Default', hex: '#000000' };
            if (item.variant?.attributesJson) {
              const attrs = item.variant.attributesJson;
              if (attrs.size) size = attrs.size;
              if (attrs.color) color = { name: attrs.color, hex: attrs.colorHex || '#000000' };
            }

            return {
              id: item.id,
              product: mappedProduct,
              quantity: item.quantity,
              selectedSize: size,
              selectedColor: color,
            };
          });
          set({ cart: mappedItems });
          localStorage.setItem('aura_cart', JSON.stringify(mappedItems));
        }
      } catch (err) {
        console.error('Error fetching cart from API:', err);
      }
    }
  },

  addToCart: async (product, quantity, size, color) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    const sId = get().sessionId || getOrGenerateSessionId();

    // Optimistic UI state update
    const currentCart = [...get().cart];
    const existingIndex = currentCart.findIndex(
      (item) =>
        item.product.id === product.id &&
        item.selectedSize === size &&
        item.selectedColor.name === color.name
    );

    if (existingIndex > -1) {
      currentCart[existingIndex].quantity += quantity;
    } else {
      currentCart.push({ product, quantity, selectedSize: size, selectedColor: color });
    }
    
    set({ cart: currentCart, isCartOpen: true });
    localStorage.setItem('aura_cart', JSON.stringify(currentCart));

    // Server-side sync
    if (isAuthenticated) {
      try {
        await api.post('/cart/add', {
          sessionId: sId,
          productId: product.id,
          quantity,
          // If you have a variant mapping, you can pass variantId here.
          // For simplicity, we can pass attributes directly if backend supports it or query it.
        });
        await get().fetchCart();
      } catch (err) {
        console.error('Failed to add to database cart:', err);
      }
    }
  },

  removeFromCart: async (productId, size, colorName, cartItemId) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    
    const updatedCart = get().cart.filter(
      (item) =>
        !(
          item.product.id === productId &&
          item.selectedSize === size &&
          item.selectedColor.name === colorName
        )
    );
    set({ cart: updatedCart });
    localStorage.setItem('aura_cart', JSON.stringify(updatedCart));

    if (isAuthenticated) {
      try {
        // If we don't have the cartItemId yet, find it in the current store items
        const idToDelete = cartItemId || get().cart.find(
          (item) =>
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor.name === colorName
        )?.id;

        if (idToDelete) {
          await api.post('/cart/remove', { cartItemId: idToDelete });
          await get().fetchCart();
        }
      } catch (err) {
        console.error('Failed to remove from database cart:', err);
      }
    }
  },

  updateCartQuantity: async (productId, size, colorName, quantity, cartItemId) => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;

    if (quantity <= 0) {
      await get().removeFromCart(productId, size, colorName, cartItemId);
      return;
    }

    const updatedCart = get().cart.map((item) =>
      item.product.id === productId &&
      item.selectedSize === size &&
      item.selectedColor.name === colorName
        ? { ...item, quantity }
        : item
    );
    set({ cart: updatedCart });
    localStorage.setItem('aura_cart', JSON.stringify(updatedCart));

    if (isAuthenticated) {
      try {
        const idToUpdate = cartItemId || get().cart.find(
          (item) =>
            item.product.id === productId &&
            item.selectedSize === size &&
            item.selectedColor.name === colorName
        )?.id;

        if (idToUpdate) {
          await api.put('/cart/update', { cartItemId: idToUpdate, quantity });
          await get().fetchCart();
        }
      } catch (err) {
        console.error('Failed to update database cart quantity:', err);
      }
    }
  },

  clearCart: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    set({ cart: [] });
    localStorage.removeItem('aura_cart');

    if (isAuthenticated) {
      try {
        await api.post('/cart/clear');
      } catch (err) {
        console.error('Failed to clear database cart:', err);
      }
    }
  },

  syncLocalCart: async () => {
    const isAuthenticated = useAuthStore.getState().isAuthenticated;
    if (!isAuthenticated) return;

    const localCart = get().cart;
    if (localCart.length === 0) {
      await get().fetchCart();
      return;
    }

    try {
      // Sync items to database sequentially
      for (const item of localCart) {
        await api.post('/cart/add', {
          productId: item.product.id,
          quantity: item.quantity,
        });
      }
      // Fetch consolidated cart from database
      await get().fetchCart();
    } catch (err) {
      console.error('Error syncing local cart with backend:', err);
    }
  },
}));
