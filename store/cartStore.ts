import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { CartItem } from '../types/order';
import { Product, ProductVariant } from '../types/product';

interface CartState {
  items: CartItem[];
  discount: number;
  gstPercent: number;
  addItem: (product: Product, variant: ProductVariant) => void;
  removeItem: (cartItemId: string) => void;
  increaseQuantity: (cartItemId: string) => void;
  decreaseQuantity: (cartItemId: string) => void;
  setDiscount: (discount: number) => void;
  setGstPercent: (gst: number) => void;
  clearCart: () => void;
  getSubtotal: () => number;
  getTotal: () => number;
  getGstAmount: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      discount: 0,
      gstPercent: 18, // Default 18% GST

      addItem: (product, variant) =>
        set((state) => {
          const cartItemId = `${product.id}-${variant.size}`;
          const existingItem = state.items.find((item) => item.cartItemId === cartItemId);
          
          if (existingItem) {
            // Check stock before adding
            if (existingItem.quantity >= variant.stock) {
              return state; // Can't add more than stock
            }
            return {
              items: state.items.map((item) =>
                item.cartItemId === cartItemId
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
            };
          }
          
          if (variant.stock <= 0) return state; // Can't add out of stock

          return { items: [...state.items, { product, variant, quantity: 1, cartItemId }] };
        }),

      removeItem: (cartItemId) =>
        set((state) => ({
          items: state.items.filter((item) => item.cartItemId !== cartItemId),
        })),

      increaseQuantity: (cartItemId) =>
        set((state) => {
          const item = state.items.find((i) => i.cartItemId === cartItemId);
          if (!item) return state;
          
          if (item.quantity >= item.variant.stock) return state; // Stock limit
          
          return {
            items: state.items.map((i) =>
              i.cartItemId === cartItemId
                ? { ...i, quantity: i.quantity + 1 }
                : i
            ),
          };
        }),

      decreaseQuantity: (cartItemId) =>
        set((state) => ({
          items: state.items
            .map((item) =>
              item.cartItemId === cartItemId
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0),
        })),

      setDiscount: (discount) => set({ discount }),
      setGstPercent: (gstPercent) => set({ gstPercent }),
      clearCart: () => set({ items: [], discount: 0 }),

      getSubtotal: () => {
        const { items } = get();
        return items.reduce((total, item) => total + item.variant.price * item.quantity, 0);
      },

      getGstAmount: () => {
        const subtotal = get().getSubtotal();
        const discount = get().discount;
        const gstPercent = get().gstPercent;
        const afterDiscount = Math.max(0, subtotal - discount);
        return (afterDiscount * gstPercent) / 100;
      },

      getTotal: () => {
        const subtotal = get().getSubtotal();
        const discount = get().discount;
        const gstAmount = get().getGstAmount();
        return Math.max(0, subtotal - discount) + gstAmount;
      },
    }),
    {
      name: 'pos-cart-store-v2', // Bust cache
    }
  )
);
