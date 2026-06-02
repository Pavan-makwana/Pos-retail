"use client";

import { AdvancedOrderTable } from "@/components/AdvancedOrderTable";
import { OrderAnalytics } from "@/components/OrderAnalytics";
import { Receipt } from "@/components/Receipt";
import { Order } from "@/types/order";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function OrdersPage() {
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  return (
    <div className="flex flex-col gap-6 h-full">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Advanced Order Management</h2>
        <p className="text-muted-foreground mt-1">View analytics, search, and manage all your past transactions.</p>
      </div>
      
      <OrderAnalytics />

      <div className="flex-1">
        <AdvancedOrderTable onViewOrder={setSelectedOrder} />
      </div>

      <Dialog open={!!selectedOrder} onOpenChange={(open) => !open && setSelectedOrder(null)}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[425px] flex flex-col items-center justify-center p-6 bg-muted/20 backdrop-blur-md">
          <DialogHeader className="w-full text-center mb-4">
            <DialogTitle>Order Receipt</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="bg-white p-2 rounded-md shadow-lg">
              <Receipt order={selectedOrder} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
