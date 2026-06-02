import { ProductGrid } from "@/components/ProductGrid";
import { Cart } from "@/components/Cart";

export default function POSPage() {
  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-100px)] gap-4">
      {/* Left Side: Product Grid */}
      <div className="flex-1 min-w-0 flex flex-col h-full">
        <ProductGrid />
      </div>
      
      {/* Right Side: Cart */}
      <div className="w-full lg:w-[400px] xl:w-[450px] flex-shrink-0 h-full">
        <Cart />
      </div>
    </div>
  );
}
