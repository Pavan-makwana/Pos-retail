"use client";

import { Order } from "@/types/order";
import { format } from "date-fns";
import { Printer } from "lucide-react";
import { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";

interface ReceiptProps {
  order: Order;
}

export function Receipt({ order }: ReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: receiptRef,
    documentTitle: `Receipt-${order.orderNumber}`,
  });

  return (
    <div className="flex flex-col items-center">
      <div 
        ref={receiptRef} 
        className="w-[300px] bg-white text-black p-4 text-xs font-mono border border-dashed border-gray-300 shadow-sm print:shadow-none print:border-none"
      >
        <div className="text-center mb-4">
          <h2 className="font-bold text-lg mb-1">RETAIL POS</h2>
          <p>123 Retail Street, Tech Hub</p>
          <p>Bangalore, KA 560001</p>
          <p>Phone: +91 9876543210</p>
          <div className="border-b-2 border-dashed border-gray-300 my-2"></div>
        </div>

        <div className="mb-2">
          <div className="flex justify-between">
            <span>Order No:</span>
            <span className="font-bold">{order.orderNumber}</span>
          </div>
          <div className="flex justify-between">
            <span>Date:</span>
            <span>{format(new Date(order.date), "dd/MM/yyyy HH:mm")}</span>
          </div>
          <div className="border-b-2 border-dashed border-gray-300 my-2"></div>
        </div>

        <table className="w-full mb-2">
          <thead>
            <tr className="text-left border-b border-gray-200">
              <th className="pb-1 w-1/2">Item</th>
              <th className="pb-1 text-center w-1/4">Qty</th>
              <th className="pb-1 text-right w-1/4">Amount</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((item) => (
              <tr key={item.productId} className="align-top">
                <td className="py-1 pr-1 truncate max-w-[140px]">{item.title} [{item.size}]</td>
                <td className="py-1 text-center">{item.quantity}</td>
                <td className="py-1 text-right">{(item.total).toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="border-t-2 border-dashed border-gray-300 pt-2 mb-2">
          <div className="flex justify-between">
            <span>Subtotal:</span>
            <span>{order.subtotal.toFixed(2)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between">
              <span>Discount:</span>
              <span>-{order.discount.toFixed(2)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>GST:</span>
            <span>{order.gst.toFixed(2)}</span>
          </div>
        </div>

        <div className="border-t-2 border-dashed border-gray-300 pt-2 mb-4 font-bold text-sm">
          <div className="flex justify-between">
            <span>GRAND TOTAL:</span>
            <span>₹{order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="text-center mt-6">
          <p>*** THANK YOU FOR SHOPPING ***</p>
          <p>Visit Again!</p>
          <svg className="w-full h-12 mt-2" xmlns="http://www.w3.org/2000/svg">
             {/* Fake barcode for aesthetics */}
            <rect x="10%" y="10" width="80%" height="30" fill="black" />
            <rect x="10%" y="10" width="80%" height="30" fill="url(#lines)" />
            <defs>
              <pattern id="lines" width="4" height="4" patternUnits="userSpaceOnUse">
                <rect width="2" height="4" fill="white" />
              </pattern>
            </defs>
          </svg>
          <p className="mt-1 tracking-widest">{order.orderNumber.replace('ORD-', '')}</p>
        </div>
      </div>

      <Button onClick={() => handlePrint()} className="mt-4 w-full max-w-[300px]">
        <Printer className="w-4 h-4 mr-2" />
        Print Receipt
      </Button>
    </div>
  );
}
