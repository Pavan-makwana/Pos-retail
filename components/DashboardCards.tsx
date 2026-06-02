"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Package, ShoppingCart, IndianRupee, AlertTriangle, TrendingUp, Boxes, Award, Wallet } from "lucide-react";
import { useProductStore } from "@/store/productStore";
import { useOrderStore } from "@/store/orderStore";
import { useEffect, useState, useMemo } from "react";
import { motion, Variants } from "framer-motion";

export function DashboardCards() {
  const products = useProductStore((state) => state.products);
  const orders = useOrderStore((state) => state.orders);

  // We need to wait for client hydration before rendering Zustand state
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = useMemo(() => {
    const totalProducts = products.length;
    const totalOrders = orders.length;
    const totalRevenue = orders.reduce((acc, order) => acc + order.totalAmount, 0);
    const totalProfit = orders.reduce((acc, order) => acc + (order.profit || 0), 0);
    
    let totalStockUnits = 0;
    let totalInventoryValue = 0;
    let lowStockCount = 0;

    products.forEach(p => {
      let pStock = 0;
      p.variants.forEach(v => {
        pStock += v.stock;
        totalStockUnits += v.stock;
        totalInventoryValue += (v.stock * v.costPrice);
      });
      if (pStock > 0 && pStock <= 15) {
        lowStockCount++; // Consider < 15 across all sizes as low stock for garment retail
      }
    });

    // Best Selling Products calculation
    const salesMap: Record<string, { title: string, qty: number }> = {};
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!salesMap[item.productId]) {
          salesMap[item.productId] = { title: item.title, qty: 0 };
        }
        salesMap[item.productId].qty += item.quantity;
      });
    });
    
    const topProduct = Object.values(salesMap).sort((a, b) => b.qty - a.qty)[0];
    const bestSellingName = topProduct ? topProduct.title : "N/A";

    return {
      totalProducts,
      totalOrders,
      totalRevenue,
      totalProfit,
      totalStockUnits,
      totalInventoryValue,
      lowStockCount,
      bestSellingName
    };
  }, [products, orders]);


  if (!mounted) {
    return null; // Return empty space or skeleton during SSR
  }

  const container: Variants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item: Variants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  const kpis = [
    { title: "Total Revenue", value: `₹${stats.totalRevenue.toFixed(2)}`, icon: IndianRupee, desc: "Lifetime revenue", color: "text-blue-500" },
    { title: "Total Profit", value: `₹${stats.totalProfit.toFixed(2)}`, icon: Wallet, desc: "Lifetime profit", color: "text-green-500" },
    { title: "Total Orders", value: `+${stats.totalOrders}`, icon: ShoppingCart, desc: "Completed transactions", color: "text-purple-500" },
    { title: "Total Products", value: stats.totalProducts, icon: Package, desc: "Unique catalog items", color: "text-orange-500" },
    { title: "Inventory Value", value: `₹${stats.totalInventoryValue.toFixed(2)}`, icon: TrendingUp, desc: "Capital in stock", color: "text-emerald-500" },
    { title: "Total Stock Units", value: stats.totalStockUnits, icon: Boxes, desc: "Pieces available", color: "text-cyan-500" },
    { title: "Low Stock Products", value: stats.lowStockCount, icon: AlertTriangle, desc: "Need restocking", color: "text-destructive" },
    { title: "Best Selling", value: stats.bestSellingName.length > 20 ? stats.bestSellingName.substring(0, 20) + "..." : stats.bestSellingName, icon: Award, desc: "Top performing item", color: "text-amber-500" },
  ];

  return (
    <motion.div 
      className="grid gap-4 md:grid-cols-2 lg:grid-cols-4"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {kpis.map((kpi, idx) => (
        <motion.div key={idx} variants={item}>
          <Card className="hover:shadow-lg transition-shadow bg-background/60 backdrop-blur-xl border-border/50 h-full">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className={`text-sm font-medium ${kpi.color}`}>{kpi.title}</CardTitle>
              <kpi.icon className={`h-4 w-4 ${kpi.color}`} />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${kpi.color === 'text-destructive' ? 'text-destructive' : ''}`}>{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {kpi.desc}
              </p>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}
