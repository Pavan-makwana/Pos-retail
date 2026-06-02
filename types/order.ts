import { Product, ProductVariant } from './product';

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  cartItemId: string; // unique ID for cart row (id + size)
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  costPrice: number; // For profit calculation
  quantity: number;
  total: number;
  size: string; // Required now
}

export interface Order {
  id: string;
  orderNumber: string;
  date: string;
  customerName?: string;
  customerPhone?: string;
  status: "completed" | "refunded" | "cancelled";
  items: OrderItem[];
  subtotal: number;
  discount: number;
  gst: number;
  totalAmount: number;
  totalCost: number; // Added for profit calculation
  profit: number; // Added for profit calculation
}
