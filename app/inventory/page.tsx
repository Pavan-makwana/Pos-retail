import { InventoryTable } from "@/components/InventoryTable";

export default function InventoryPage() {
  return (
    <div className="flex flex-col gap-6 h-full">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Inventory</h2>
        <p className="text-muted-foreground">Track stock levels and status.</p>
      </div>
      
      <div className="flex-1">
        <InventoryTable />
      </div>
    </div>
  );
}
