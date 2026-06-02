export interface ProductRating {
  rate: number;
  count: number;
}

export interface ProductVariant {
  size: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  price: number;
  costPrice: number;
  stock: number;
  sku: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  category: string;
  image: string;
  rating: ProductRating;
  variants: ProductVariant[];
}
