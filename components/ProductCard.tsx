import { Product } from "@/types/product";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";

interface ProductCardProps {
  product: Product;
  onClick: (product: Product) => void;
}

export function ProductCard({ product, onClick }: ProductCardProps) {
  const totalStock = product.variants.reduce((acc, variant) => acc + variant.stock, 0);
  const isLowStock = totalStock > 0 && totalStock <= 5;
  const isOutOfStock = totalStock === 0;

  const prices = product.variants.map(v => v.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  
  const priceDisplay = minPrice === maxPrice 
    ? `₹${minPrice.toFixed(2)}` 
    : `₹${minPrice.toFixed(2)} - ₹${maxPrice.toFixed(2)}`;

  return (
    <motion.div
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.98 }}
    >
      <Card 
        className={`overflow-hidden cursor-pointer transition-colors bg-card/80 backdrop-blur-sm border-border/50 hover:border-primary/50 ${isOutOfStock ? 'opacity-50 pointer-events-none' : 'hover:shadow-xl shadow-md'}`}
        onClick={() => onClick(product)}
      >
        <div className="aspect-square relative overflow-hidden bg-white p-4 flex items-center justify-center">
          <motion.img 
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.3 }}
            src={product.image} 
            alt={product.title} 
            className="object-contain h-full w-full mix-blend-multiply"
            onError={(e) => {
              (e.target as HTMLImageElement).src = "https://via.placeholder.com/150";
            }}
          />
          {isOutOfStock && (
            <div className="absolute inset-0 bg-background/80 flex items-center justify-center backdrop-blur-sm">
              <Badge variant="destructive" className="text-sm shadow-lg">Out of Stock</Badge>
            </div>
          )}
        </div>
        <CardContent className="p-3">
          <div className="flex flex-col space-y-1.5">
            <h3 className="font-semibold text-sm line-clamp-2 leading-tight" title={product.title}>
              {product.title}
            </h3>
            <div className="flex flex-col pt-1">
              <span className="font-bold text-primary text-sm">{priceDisplay}</span>
              <div className="flex items-center justify-between mt-1">
                {isLowStock && (
                  <Badge variant="outline" className="text-orange-500 border-orange-500 text-[10px] uppercase font-bold tracking-wider">
                    Low: {totalStock}
                  </Badge>
                )}
                {!isLowStock && !isOutOfStock && (
                  <span className="text-xs text-muted-foreground font-medium">{totalStock} in stock</span>
                )}
                <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm">
                  {product.variants.length} Sizes
                </span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
