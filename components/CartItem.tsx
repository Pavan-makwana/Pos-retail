"use client";

import { CartItem as CartItemType } from "@/types/order";
import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCartStore } from "@/store/cartStore";

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const { increaseQuantity, decreaseQuantity, removeItem } = useCartStore();

  return (
    <div className="flex items-center justify-between p-3 border-b hover:bg-muted/50 transition-colors">
      <div className="flex flex-col flex-1 max-w-[55%]">
        <span className="font-medium text-sm truncate" title={item.title}>
          {item.title}
        </span>
        <span className="text-xs text-muted-foreground">
          ₹{item.price.toFixed(2)} / each
          {item.selectedSize && ` • Size: ${item.selectedSize}`}
        </span>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="flex items-center border rounded-md h-8">
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-full w-8 rounded-none rounded-l-md"
            onClick={() => decreaseQuantity(item.cartItemId)}
          >
            <Minus className="h-3 w-3" />
          </Button>
          <div className="w-8 flex items-center justify-center text-sm font-medium">
            {item.quantity}
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-full w-8 rounded-none rounded-r-md"
            onClick={() => increaseQuantity(item.cartItemId)}
          >
            <Plus className="h-3 w-3" />
          </Button>
        </div>
        
        <div className="w-16 text-right font-medium text-sm">
          ₹{(item.price * item.quantity).toFixed(2)}
        </div>
        
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
          onClick={() => removeItem(item.cartItemId)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
