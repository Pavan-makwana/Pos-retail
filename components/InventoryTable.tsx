"use client";

import { useProductStore } from "@/store/productStore";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useMemo } from "react";
import { Input } from "@/components/ui/input";
import { Search, Plus, Edit2, ArrowDownToLine, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Product, ProductVariant } from "@/types/product";

type ActionType = "add" | "adjust" | "transfer" | null;

export function InventoryTable() {
  const { products, increaseStock, adjustStock, transferStock } = useProductStore();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");

  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [actionType, setActionType] = useState<ActionType>(null);
  const [selectedItem, setSelectedItem] = useState<{ product: Product, variant: ProductVariant } | null>(null);
  const [actionQuantity, setActionQuantity] = useState<number | "">("");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Flatten products into variants for the table
  const flattenedInventory = useMemo(() => {
    return products.flatMap(product => 
      product.variants.map(variant => ({ product, variant }))
    ).filter(item => 
      item.product.title.toLowerCase().includes(search.toLowerCase()) || 
      item.variant.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  if (!mounted) return <div>Loading inventory...</div>;

  const openActionModal = (product: Product, variant: ProductVariant, type: ActionType) => {
    setSelectedItem({ product, variant });
    setActionType(type);
    setActionQuantity(type === "adjust" ? variant.stock : "");
    setIsActionModalOpen(true);
  };

  const handleActionSubmit = () => {
    if (!selectedItem || !actionType || actionQuantity === "") return;
    const qty = Number(actionQuantity);
    
    try {
      if (actionType === "add") {
        increaseStock(selectedItem.product.id, selectedItem.variant.size, qty);
        toast.success(`Added ${qty} units to ${selectedItem.variant.sku}`);
      } else if (actionType === "adjust") {
        adjustStock(selectedItem.product.id, selectedItem.variant.size, qty);
        toast.success(`Adjusted ${selectedItem.variant.sku} stock to ${qty}`);
      } else if (actionType === "transfer") {
        transferStock(selectedItem.product.id, selectedItem.variant.size, qty, "Transfer from Main Warehouse");
        toast.success(`Transferred ${qty} units from Main Warehouse`);
      }
      setIsActionModalOpen(false);
    } catch (error) {
      toast.error("Failed to update inventory.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search by product name or SKU..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="text-sm text-muted-foreground">
          Showing {flattenedInventory.length} variants
        </div>
      </div>

      <div className="rounded-md border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>SKU</TableHead>
              <TableHead className="text-center">Size</TableHead>
              <TableHead className="text-right">Cost</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-center">Stock</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {flattenedInventory.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center">
                  No inventory found matching your search.
                </TableCell>
              </TableRow>
            ) : (
              flattenedInventory.map(({ product, variant }) => {
                const isOutOfStock = variant.stock === 0;
                const isLowStock = variant.stock > 0 && variant.stock <= 5;
                
                return (
                  <TableRow key={variant.sku} className="group hover:bg-muted/20">
                    <TableCell>
                      <div className="h-10 w-10 rounded overflow-hidden bg-white flex items-center justify-center border">
                        <img 
                          src={product.image} 
                          alt={product.title} 
                          className="h-full w-full object-contain mix-blend-multiply"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium max-w-[200px] truncate" title={product.title}>
                      {product.title}
                    </TableCell>
                    <TableCell className="text-xs font-mono text-muted-foreground">
                      {variant.sku}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className="font-bold">{variant.size}</Badge>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground text-sm">₹{variant.costPrice.toFixed(2)}</TableCell>
                    <TableCell className="text-right font-medium">₹{variant.price.toFixed(2)}</TableCell>
                    <TableCell className="text-center">
                      <span className={`text-lg font-bold ${isOutOfStock ? 'text-destructive' : ''}`}>
                        {variant.stock}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      {isOutOfStock ? (
                        <Badge variant="destructive">Out of Stock</Badge>
                      ) : isLowStock ? (
                        <Badge variant="outline" className="text-orange-500 border-orange-500">Low Stock</Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">Open menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-[160px]">
                          <DropdownMenuLabel>Manage Stock</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => openActionModal(product, variant, "add")}>
                            <Plus className="mr-2 h-4 w-4" /> Add Stock
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openActionModal(product, variant, "adjust")}>
                            <Edit2 className="mr-2 h-4 w-4" /> Adjust Stock
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openActionModal(product, variant, "transfer")}>
                            <ArrowDownToLine className="mr-2 h-4 w-4" /> Transfer In
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isActionModalOpen} onOpenChange={setIsActionModalOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {actionType === "add" && "Add Stock"}
              {actionType === "adjust" && "Stock Adjustment"}
              {actionType === "transfer" && "Transfer from Main Inventory"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-1">
              <h4 className="text-sm font-semibold">{selectedItem?.product.title}</h4>
              <p className="text-xs text-muted-foreground">SKU: {selectedItem?.variant.sku} | Size: {selectedItem?.variant.size}</p>
              <p className="text-sm font-medium pt-2">Current Stock: <span className="font-bold">{selectedItem?.variant.stock}</span></p>
            </div>
            
            <div className="space-y-2">
              <label htmlFor="quantity" className="text-sm font-medium leading-none">
                {actionType === "adjust" ? "New Total Quantity" : "Quantity to Process"}
              </label>
              <Input
                id="quantity"
                type="number"
                min="0"
                value={actionQuantity}
                onChange={(e) => setActionQuantity(e.target.value === "" ? "" : Number(e.target.value))}
                placeholder="Enter amount..."
                className="w-full"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsActionModalOpen(false)}>Cancel</Button>
            <Button onClick={handleActionSubmit} disabled={actionQuantity === "" || Number(actionQuantity) < 0}>
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
