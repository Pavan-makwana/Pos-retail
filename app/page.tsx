import { DashboardCards } from "@/components/DashboardCards";
import { DashboardCharts } from "@/components/DashboardCharts";
import { OrderTable } from "@/components/OrderTable";

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
        <p className="text-muted-foreground">
          Overview of your store's performance.
        </p>
      </div>
      
      <DashboardCards />
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <div className="col-span-4 lg:col-span-4 border rounded-lg bg-card text-card-foreground shadow-sm">
          <DashboardCharts />
        </div>
        <div className="col-span-4 lg:col-span-3 border rounded-lg bg-card text-card-foreground shadow-sm p-6 overflow-hidden">
          <h3 className="font-semibold leading-none tracking-tight mb-4">Recent Orders</h3>
          <OrderTable />
        </div>
      </div>
    </div>
  );
}
