"use client";

import { useProductStore } from "@/store/productStore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Search, Edit, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Product } from "@/types/product";

export default function ProductsPage() {
  const { products, addProduct, updateProduct, deleteProduct } = useProductStore();
  const [mounted, setMounted] = useState(false);
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    price: "",
    category: "",
    stock: "",
    image: "",
    description: ""
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleOpenDialog = (product?: Product) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        title: product.title,
        price: product.variants?.[0]?.price.toString() || "0",
        category: product.category,
        stock: product.variants?.reduce((acc, v) => acc + v.stock, 0).toString() || "0",
        image: product.image,
        description: product.description
      });
    } else {
      setEditingProduct(null);
      setFormData({
        title: "",
        price: "",
        category: "",
        stock: "",
        image: "",
        description: ""
      });
    }
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    if (!formData.title || !formData.price || !formData.category) {
      toast.error("Please fill in required fields");
      return;
    }

    const basePrice = Number(formData.price);
    
    // Generate new variants for new products
    const generateVariants = (price: number, id: string) => {
      const sizes: ("XS"|"S"|"M"|"L"|"XL"|"XXL")[] = ["XS", "S", "M", "L", "XL", "XXL"];
      return sizes.map((size, index) => {
        const sizeMultiplier = 1 + (index * 0.05);
        const sellingPrice = Number((price * sizeMultiplier).toFixed(2));
        const margin = 0.4 + (Math.random() * 0.2);
        const costPrice = Number((sellingPrice * margin).toFixed(2));
        return {
          size,
          price: sellingPrice,
          costPrice,
          stock: Math.floor(Number(formData.stock) / 6) || 10, 
          sku: `SKU-${id}-${size}`
        };
      });
    };

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        title: formData.title,
        category: formData.category,
        image: formData.image || "https://via.placeholder.com/150",
        description: formData.description,
      });
      toast.success("Product updated successfully (Variants preserved)");
    } else {
      const newId = crypto.randomUUID();
      addProduct({
        title: formData.title,
        category: formData.category,
        image: formData.image || "https://via.placeholder.com/150",
        description: formData.description,
        rating: { rate: 0, count: 0 },
        variants: generateVariants(basePrice, newId)
      } as any);
      toast.success("Product added successfully");
    }
    
    setIsDialogOpen(false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct(id);
      toast.success("Product deleted");
    }
  };

  if (!mounted) return <div>Loading products...</div>;

  const filteredProducts = products.filter(p => 
    p.title.toLowerCase().includes(search.toLowerCase()) || 
    p.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 h-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Products</h2>
          <p className="text-muted-foreground">Manage your product catalog.</p>
        </div>
        <Button onClick={() => handleOpenDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Product
        </Button>
      </div>
      
      <div className="flex items-center">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search products..." 
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>
      
      <div className="rounded-md border bg-card flex-1 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Image</TableHead>
              <TableHead>Product Name</TableHead>
              <TableHead>Category</TableHead>
              <TableHead className="text-right">Price</TableHead>
              <TableHead className="text-center">Stock</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-24 text-center">
                  No products found.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => {
                const totalStock = product.variants ? product.variants.reduce((acc, v) => acc + v.stock, 0) : 0;
                const prices = product.variants ? product.variants.map(v => v.price) : [0];
                const minPrice = prices.length ? Math.min(...prices) : 0;
                const maxPrice = prices.length ? Math.max(...prices) : 0;
                
                const priceDisplay = minPrice === maxPrice 
                  ? `₹${minPrice.toFixed(2)}` 
                  : `₹${minPrice.toFixed(2)} - ₹${maxPrice.toFixed(2)}`;

                return (
                  <TableRow key={product.id}>
                    <TableCell>
                      <div className="h-10 w-10 rounded overflow-hidden bg-white flex items-center justify-center border">
                        <img 
                          src={product.image} 
                          alt={product.title} 
                          className="h-full w-full object-contain mix-blend-multiply"
                          onError={(e) => { (e.target as HTMLImageElement).src = "https://via.placeholder.com/40"; }}
                        />
                      </div>
                    </TableCell>
                    <TableCell className="font-medium max-w-xs truncate" title={product.title}>
                      {product.title}
                    </TableCell>
                    <TableCell className="capitalize">{product.category}</TableCell>
                    <TableCell className="text-right font-medium">{priceDisplay}</TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center">
                        <span className="font-bold">{totalStock}</span>
                        <span className="text-[10px] text-muted-foreground">{product.variants?.length || 0} variants</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(product)}>
                        <Edit className="h-4 w-4 text-blue-500" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(product.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingProduct ? 'Edit Product' : 'Add New Product'}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <label htmlFor="title" className="text-sm font-medium">Title</label>
              <Input 
                id="title" 
                value={formData.title} 
                onChange={(e) => setFormData({...formData, title: e.target.value})} 
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <label htmlFor="price" className="text-sm font-medium">Price (₹)</label>
                <Input 
                  id="price" 
                  type="number" 
                  value={formData.price} 
                  onChange={(e) => setFormData({...formData, price: e.target.value})} 
                />
              </div>
              <div className="grid gap-2">
                <label htmlFor="stock" className="text-sm font-medium">Stock Quantity</label>
                <Input 
                  id="stock" 
                  type="number" 
                  value={formData.stock} 
                  onChange={(e) => setFormData({...formData, stock: e.target.value})} 
                />
              </div>
            </div>
            <div className="grid gap-2">
              <label htmlFor="category" className="text-sm font-medium">Category</label>
              <Input 
                id="category" 
                value={formData.category} 
                onChange={(e) => setFormData({...formData, category: e.target.value})} 
              />
            </div>
            <div className="grid gap-2">
              <label htmlFor="image" className="text-sm font-medium">Image URL</label>
              <Input 
                id="image" 
                value={formData.image} 
                onChange={(e) => setFormData({...formData, image: e.target.value})} 
                placeholder="https://example.com/image.png"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
