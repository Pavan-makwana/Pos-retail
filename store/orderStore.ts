import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Order, OrderItem } from '../types/order';
import { faker } from '@faker-js/faker';

// Generate some mock orders for initial state
const generateMockOrders = (): Order[] => {
  const orders: Order[] = [];
  const statuses: ("completed" | "refunded" | "cancelled")[] = ["completed", "completed", "completed", "refunded", "cancelled"];
  
  for (let i = 0; i < 50; i++) {
    const totalItems = faker.number.int({ min: 1, max: 5 });
    let subtotal = 0;
    let totalCost = 0;

    const items: OrderItem[] = Array.from({ length: totalItems }).map(() => {
      const price = faker.number.float({ min: 10, max: 100, fractionDigits: 2 });
      // Realistic margin
      const margin = 0.4 + (Math.random() * 0.2);
      const costPrice = Number((price * margin).toFixed(2));
      const quantity = faker.number.int({ min: 1, max: 3 });
      const total = price * quantity;
      
      subtotal += total;
      totalCost += costPrice * quantity;

      return {
        productId: faker.string.uuid(),
        title: faker.commerce.productName(),
        price,
        costPrice,
        quantity,
        total,
        size: faker.helpers.arrayElement(["XS", "S", "M", "L", "XL", "XXL"])
      };
    });

    const discount = faker.number.float({ min: 0, max: 10, fractionDigits: 2 }); // Lower discount relative to cost
    const gst = (subtotal - discount) * 0.18;
    const totalAmount = subtotal - discount + gst;
    
    // Profit = Total Revenue (excluding GST but including discount) - Total Cost
    const profit = (subtotal - discount) - totalCost;
    
    // Generate dates within the last 2 months
    const date = faker.date.recent({ days: 60 }).toISOString();
    
    orders.push({
      id: faker.string.uuid(),
      orderNumber: `ORD-${faker.string.numeric(6)}`,
      date,
      customerName: faker.person.fullName(),
      customerPhone: faker.phone.number({ style: 'national' }),
      status: statuses[Math.floor(Math.random() * statuses.length)],
      items,
      subtotal,
      discount,
      gst,
      totalAmount,
      totalCost,
      profit
    });
  }
  
  // Sort descending by date
  return orders.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
};

interface OrderState {
  orders: Order[];
  addOrder: (order: Order) => void;
  clearOrders: () => void;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set) => ({
      orders: generateMockOrders(),
      addOrder: (order) =>
        set((state) => ({
          orders: [order, ...state.orders],
        })),
      clearOrders: () => set({ orders: [] }),
    }),
    {
      name: 'pos-order-store-v2', // Changed name to bust old cache!
    }
  )
);
