import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Product, ProductVariant } from '../types/product';
import { initialProducts } from '../data/products';
import { v4 as uuidv4 } from 'uuid';

export interface TransferHistory {
  id: string;
  date: string;
  productId: string;
  size: string;
  quantity: number;
  type: 'incoming' | 'outgoing' | 'adjustment';
  notes?: string;
}

interface ProductState {
  products: Product[];
  transferHistory: TransferHistory[];
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Inventory Management Actions
  reduceStock: (productId: string, size: string, quantity: number) => void;
  increaseStock: (productId: string, size: string, quantity: number) => void;
  adjustStock: (productId: string, size: string, newQuantity: number) => void;
  transferStock: (productId: string, size: string, quantity: number, notes?: string) => void;
}

export const useProductStore = create<ProductState>()(
  persist(
    (set) => ({
      products: initialProducts,
      transferHistory: [],
      
      addProduct: (product) =>
        set((state) => ({
          products: [{ ...product, id: uuidv4() }, ...state.products],
        })),
        
      updateProduct: (id, updatedProduct) =>
        set((state) => ({
          products: state.products.map((p) =>
            p.id === id ? { ...p, ...updatedProduct } : p
          ),
        })),
        
      deleteProduct: (id) =>
        set((state) => ({
          products: state.products.filter((p) => p.id !== id),
        })),
        
      reduceStock: (productId, size, quantity) =>
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => 
                v.size === size ? { ...v, stock: Math.max(0, v.stock - quantity) } : v
              )
            };
          }),
        })),
        
      increaseStock: (productId, size, quantity) =>
        set((state) => ({
          products: state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => 
                v.size === size ? { ...v, stock: v.stock + quantity } : v
              )
            };
          }),
        })),

      adjustStock: (productId, size, newQuantity) =>
        set((state) => {
          let diff = 0;
          const updatedProducts = state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => {
                if (v.size === size) {
                  diff = newQuantity - v.stock;
                  return { ...v, stock: newQuantity };
                }
                return v;
              })
            };
          });

          if (diff !== 0) {
            const historyItem: TransferHistory = {
              id: uuidv4(),
              date: new Date().toISOString(),
              productId,
              size,
              quantity: Math.abs(diff),
              type: 'adjustment',
              notes: `Manual adjustment ${diff > 0 ? '+' : ''}${diff}`
            };
            return { products: updatedProducts, transferHistory: [historyItem, ...state.transferHistory] };
          }
          return { products: updatedProducts };
        }),

      transferStock: (productId, size, quantity, notes) =>
        set((state) => {
          const updatedProducts = state.products.map((p) => {
            if (p.id !== productId) return p;
            return {
              ...p,
              variants: p.variants.map((v) => 
                v.size === size ? { ...v, stock: v.stock + quantity } : v
              )
            };
          });

          const historyItem: TransferHistory = {
            id: uuidv4(),
            date: new Date().toISOString(),
            productId,
            size,
            quantity,
            type: 'incoming',
            notes: notes || 'Transfer from Main Inventory'
          };

          return { 
            products: updatedProducts, 
            transferHistory: [historyItem, ...state.transferHistory] 
          };
        }),
    }),
    {
      name: 'pos-product-store-v2', // Changed name to bust old cache!
    }
  )
);
