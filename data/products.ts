import { Product, ProductVariant } from '../types/product';
import productsData from '../store/products.json';

const SIZES: ProductVariant["size"][] = ["XS", "S", "M", "L", "XL", "XXL"];

// Generate mock variants for each product
const generateVariants = (basePrice: number, productId: string | number): ProductVariant[] => {
  return SIZES.map((size, index) => {
    // Make prices vary slightly by size (larger sizes might cost a bit more)
    const sizeMultiplier = 1 + (index * 0.05);
    const sellingPrice = Number((basePrice * sizeMultiplier).toFixed(2));
    
    // Cost price is roughly 40-60% of selling price
    const margin = 0.4 + (Math.random() * 0.2);
    const costPrice = Number((sellingPrice * margin).toFixed(2));
    
    return {
      size,
      price: sellingPrice,
      costPrice,
      stock: Math.floor(Math.random() * 30), // 0 to 29 stock per size
      sku: `SKU-${productId}-${size}`
    };
  });
};

export const initialProducts: Product[] = productsData.map((item: any) => {
  return {
    id: String(item.id),
    title: item.title,
    description: item.description,
    category: item.category,
    image: item.image,
    rating: item.rating,
    variants: generateVariants(item.price, item.id)
  };
});
