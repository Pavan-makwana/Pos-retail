"use client";

import { useProductStore } from "@/store/productStore";
import { useCartStore } from "@/store/cartStore";
import { ProductCard } from "./ProductCard";
import { useState, useMemo, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Product, ProductVariant } from "@/types/product";

export function ProductGrid() {
  const products = useProductStore((state) => state.products);
  const addItem = useCartStore((state) => state.addItem);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const [mounted, setMounted] = useState(false);

  // Size selection state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [isSizeDialogOpen, setIsSizeDialogOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const categories = useMemo(() => {
    const cats = new Set(products.map(p => p.category));
    return ["All", ...Array.from(cats)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchesSearch = product.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = activeCategory === "All" || product.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [products, search, activeCategory]);

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    // Find first available variant
    const firstAvailable = product.variants.find(v => v.stock > 0);
    setSelectedVariant(firstAvailable || product.variants[0]);
    setIsSizeDialogOpen(true);
  };

  const handleConfirmSize = () => {
    if (selectedProduct && selectedVariant) {
      if (selectedVariant.stock <= 0) {
        toast.error(`${selectedVariant.size} is out of stock!`);
        return;
      }
      addItem(selectedProduct, selectedVariant);
      toast.success(`${selectedProduct.title.substring(0, 20)}... (${selectedVariant.size}) added to cart`);
      setIsSizeDialogOpen(false);
      setSelectedProduct(null);
      setSelectedVariant(null);
    }
  };

  if (!mounted) return <div className="h-full w-full flex items-center justify-center">Loading products...</div>;

  return (
    <div className="flex flex-col h-full bg-background rounded-lg border shadow-sm">
      <div className="p-4 border-b space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search products by name or barcode..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <ScrollArea className="w-full whitespace-nowrap pb-2">
          <div className="flex space-x-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={activeCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveCategory(category)}
                className="capitalize"
              >
                {category}
              </Button>
            ))}
          </div>
        </ScrollArea>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        {filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <p>No products found.</p>
            <Button variant="link" onClick={() => { setSearch(""); setActiveCategory("All"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 pb-4">
            {filteredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                onClick={handleProductClick} 
              />
            ))}
          </div>
        )}
      </ScrollArea>

      <Dialog open={isSizeDialogOpen} onOpenChange={setIsSizeDialogOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Select Size - {selectedProduct?.title}</DialogTitle>
          </DialogHeader>
          <div className="py-6">
            <div className="grid grid-cols-3 gap-3">
              {selectedProduct?.variants.map((variant) => {
                const isSelected = selectedVariant?.size === variant.size;
                const isOutOfStock = variant.stock === 0;
                
                return (
                  <button 
                    key={variant.size}
                    disabled={isOutOfStock}
                    onClick={() => setSelectedVariant(variant)}
                    className={`relative p-4 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1
                      ${isSelected ? 'border-primary bg-primary/5 shadow-md scale-105 z-10' : 'border-border hover:border-primary/30'}
                      ${isOutOfStock ? 'opacity-40 cursor-not-allowed bg-muted' : 'cursor-pointer'}`}
                  >
                    <span className="text-xl font-bold">{variant.size}</span>
                    <span className="text-sm font-semibold">₹{variant.price.toFixed(2)}</span>
                    <span className={`text-xs ${isOutOfStock ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {isOutOfStock ? 'Out of Stock' : `${variant.stock} in stock`}
                    </span>
                    
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center shadow-sm">
                        ✓
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSizeDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleConfirmSize} disabled={!selectedVariant || selectedVariant.stock === 0}>
              Add to Cart
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
