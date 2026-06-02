"use client";

import { useCartStore } from "@/store/cartStore";
import { useOrderStore } from "@/store/orderStore";
import { useProductStore } from "@/store/productStore";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Trash2, Plus, Minus, Receipt as ReceiptIcon } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Receipt } from "./Receipt";
import { Order } from "@/types/order";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";

export function Cart() {
  const { items, removeItem, increaseQuantity, decreaseQuantity, getTotal, getSubtotal, getGstAmount, discount, clearCart } = useCartStore();
  const addOrder = useOrderStore((state) => state.addOrder);
  const reduceStock = useProductStore((state) => state.reduceStock);
  const [mounted, setMounted] = useState(false);
  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);
  
  // Customer info
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <div className="h-full bg-card border-l p-4 flex flex-col shadow-xl">Loading cart...</div>;

  const handleCheckout = () => {
    if (items.length === 0) return;

    let totalCost = 0;
    const orderItems = items.map(item => {
      totalCost += item.variant.costPrice * item.quantity;
      return {
        productId: item.product.id,
        title: item.product.title,
        price: item.variant.price,
        costPrice: item.variant.costPrice,
        quantity: item.quantity,
        total: item.variant.price * item.quantity,
        size: item.variant.size
      };
    });

    const subtotal = getSubtotal();
    const gst = getGstAmount();
    const totalAmount = getTotal();
    const profit = (subtotal - discount) - totalCost;

    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString(),
      customerName: customerName || undefined,
      customerPhone: customerPhone || undefined,
      status: "completed",
      items: orderItems,
      subtotal,
      discount,
      gst,
      totalAmount,
      totalCost,
      profit
    };

    // Process order
    addOrder(newOrder);
    
    // Reduce stock specifically for variants
    items.forEach(item => {
      reduceStock(item.product.id, item.variant.size, item.quantity);
    });

    setLastOrder(newOrder);
    setIsReceiptOpen(true);
    
    toast.success(`Order ${newOrder.orderNumber} completed successfully!`);
    
    // Reset
    clearCart();
    setCustomerName("");
    setCustomerPhone("");
  };

  return (
    <div className="h-full flex flex-col bg-card rounded-lg border shadow-sm">
      <div className="p-4 border-b bg-muted/30">
        <h2 className="text-xl font-bold flex items-center">
          <ReceiptIcon className="mr-2 h-5 w-5 text-primary" /> Current Order
        </h2>
        <div className="mt-3 flex flex-col gap-2">
          <input 
            type="text" 
            placeholder="Customer Name (Optional)" 
            className="w-full text-sm p-2 rounded-md border bg-background"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
          />
          <input 
            type="text" 
            placeholder="Customer Phone (Optional)" 
            className="w-full text-sm p-2 rounded-md border bg-background"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
          />
        </div>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-60 mt-20">
            <ReceiptIcon className="h-16 w-16 mb-4 opacity-20" />
            <p>Your cart is empty.</p>
            <p className="text-sm mt-1">Select a product to begin.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div 
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20, scale: 0.9 }}
                  key={item.cartItemId} 
                  className="flex items-center justify-between bg-background p-3 rounded-md border group hover:border-primary/40 transition-colors"
                >
                  <div className="flex-1 min-w-0 pr-2">
                    <h4 className="text-sm font-semibold truncate" title={item.product.title}>{item.product.title}</h4>
                    <div className="text-xs text-muted-foreground mt-0.5 flex items-center gap-2">
                      <span className="font-medium px-1.5 py-0.5 bg-muted rounded-sm text-foreground">Size {item.variant.size}</span>
                      <span>₹{item.variant.price.toFixed(2)}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="flex items-center border rounded-md overflow-hidden bg-background">
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-none" onClick={() => decreaseQuantity(item.cartItemId)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <Button variant="ghost" size="icon" className="h-7 w-7 rounded-none" onClick={() => increaseQuantity(item.cartItemId)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => removeItem(item.cartItemId)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t bg-muted/10 space-y-3">
        <div className="space-y-1.5 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span>
            <span>₹{getSubtotal().toFixed(2)}</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-green-600 dark:text-green-400">
              <span>Discount</span>
              <span>-₹{discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between text-muted-foreground">
            <span>GST (18%)</span>
            <span>₹{getGstAmount().toFixed(2)}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-center border-t pt-3 pb-2">
          <span className="font-bold text-lg">Total</span>
          <span className="font-bold text-2xl text-primary">₹{getTotal().toFixed(2)}</span>
        </div>
        
        <Dialog open={isReceiptOpen} onOpenChange={setIsReceiptOpen}>
          <DialogTrigger asChild>
            <div className="hidden">Receipt Trigger</div>
          </DialogTrigger>
          <DialogContent aria-describedby={undefined} className="max-w-md bg-white text-black p-0 border-0">
            <div className="sr-only">
              <h2>Receipt</h2>
            </div>
            {lastOrder && <Receipt order={lastOrder} />}
          </DialogContent>
        </Dialog>

        <Button 
          className="w-full h-14 text-lg font-bold shadow-lg" 
          disabled={items.length === 0}
          onClick={handleCheckout}
        >
          Checkout
        </Button>
      </div>
    </div>
  );
}
