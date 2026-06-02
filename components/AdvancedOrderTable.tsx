"use client";

import { useState, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  getFilteredRowModel,
  ColumnFiltersState,
  FilterFn,
} from "@tanstack/react-table";
import { Order } from "@/types/order";
import { useOrderStore } from "@/store/orderStore";
import { format, isToday, isYesterday, isThisWeek, subWeeks, isThisMonth, subMonths, isThisYear, subYears, isWithinInterval } from "date-fns";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Eye, Calendar as CalendarIcon, ChevronDown, FilterX, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { DateRange } from "react-day-picker";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

export function AdvancedOrderTable({ onViewOrder }: { onViewOrder: (order: Order) => void }) {
  const orders = useOrderStore((state) => state.orders);
  
  const [mounted, setMounted] = useState(false);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [dateFilterType, setDateFilterType] = useState<string>("all");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Custom global filter that searches across OrderID, CustomerName, and Product Names
  const customGlobalFilter: FilterFn<Order> = (row, columnId, value, addMeta) => {
    const search = value.toLowerCase();
    const order = row.original;
    if (order.orderNumber.toLowerCase().includes(search)) return true;
    if (order.customerName && order.customerName.toLowerCase().includes(search)) return true;
    if (order.items.some(item => item.title.toLowerCase().includes(search))) return true;
    return false;
  };

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      if (dateFilterType === "all") return true;
      const orderDate = new Date(order.date);
      
      switch (dateFilterType) {
        case "today": return isToday(orderDate);
        case "yesterday": return isYesterday(orderDate);
        case "this_week": return isThisWeek(orderDate);
        case "prev_week": {
          const lastWeek = subWeeks(new Date(), 1);
          return isThisWeek(orderDate) === false && orderDate > subWeeks(lastWeek, 1);
        }
        case "this_month": return isThisMonth(orderDate);
        case "prev_month": return isThisMonth(orderDate) === false && orderDate > subMonths(new Date(), 2);
        case "this_year": return isThisYear(orderDate);
        case "prev_year": return isThisYear(orderDate) === false && orderDate > subYears(new Date(), 2);
        case "custom":
          if (dateRange?.from && dateRange?.to) {
            return isWithinInterval(orderDate, { start: dateRange.from, end: dateRange.to });
          }
          return true;
        default: return true;
      }
    });
  }, [orders, dateFilterType, dateRange]);

  const columns: ColumnDef<Order>[] = [
    {
      accessorKey: "orderNumber",
      header: "Order ID",
      cell: ({ row }) => <span className="font-semibold">{row.getValue("orderNumber")}</span>,
    },
    {
      accessorKey: "date",
      header: "Date & Time",
      cell: ({ row }) => {
        const date = new Date(row.getValue("date"));
        return (
          <div className="flex flex-col">
            <span className="font-medium">{format(date, "MMM dd, yyyy")}</span>
            <span className="text-xs text-muted-foreground">{format(date, "hh:mm a")}</span>
          </div>
        );
      },
    },
    {
      accessorKey: "customerName",
      header: "Customer",
      cell: ({ row }) => {
        const name = row.getValue("customerName") as string;
        const phone = row.original.customerPhone;
        return (
          <div className="flex flex-col">
            <span className="font-medium truncate max-w-[120px]" title={name}>{name || "Guest"}</span>
            {phone && <span className="text-xs text-muted-foreground">{phone}</span>}
          </div>
        );
      }
    },
    {
      id: "items",
      header: "Total Items",
      cell: ({ row }) => row.original.items.reduce((acc, item) => acc + item.quantity, 0),
    },
    {
      accessorKey: "totalAmount",
      header: () => <div className="text-right">Grand Total</div>,
      cell: ({ row }) => {
        const amount = parseFloat(row.getValue("totalAmount"));
        return <div className="text-right font-bold text-primary">₹{amount.toFixed(2)}</div>;
      },
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const status = row.getValue("status") as string;
        return (
          <Badge 
            variant="outline" 
            className={cn(
              "capitalize",
              status === "completed" && "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800",
              status === "refunded" && "bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800",
              status === "cancelled" && "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800",
            )}
          >
            {status || "completed"}
          </Badge>
        );
      },
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const order = row.original;
        return (
          <Button variant="ghost" size="icon" onClick={() => onViewOrder(order)}>
            <Eye className="h-4 w-4" />
          </Button>
        );
      },
    },
  ];

  const table = useReactTable({
    data: filteredOrders,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    globalFilterFn: customGlobalFilter,
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    state: {
      sorting,
      columnFilters,
      globalFilter,
    },
    initialState: {
      pagination: { pageSize: 10 },
    },
  });

  if (!mounted) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search ID, Customer, or Product..."
            value={globalFilter}
            onChange={(e) => setGlobalFilter(e.target.value)}
            className="pl-9 bg-background/50 backdrop-blur-sm"
          />
        </div>
        <div className="flex gap-2">
          {dateFilterType === "custom" && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="justify-start text-left font-normal bg-background/50 backdrop-blur-sm">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateRange?.from ? (
                    dateRange.to ? (
                      <>
                        {format(dateRange.from, "LLL dd, y")} -{" "}
                        {format(dateRange.to, "LLL dd, y")}
                      </>
                    ) : (
                      format(dateRange.from, "LLL dd, y")
                    )
                  ) : (
                    <span>Pick a date range</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                  autoFocus
                  mode="range"
                  defaultMonth={dateRange?.from || new Date()}
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={2}
                />
              </PopoverContent>
            </Popover>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="bg-background/50 backdrop-blur-sm">
                Filter by Date <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Time Period</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDateFilterType("all")}>All Time</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDateFilterType("today")}>Today</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDateFilterType("yesterday")}>Yesterday</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDateFilterType("this_week")}>This Week</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDateFilterType("prev_week")}>Previous Week</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDateFilterType("this_month")}>This Month</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDateFilterType("prev_month")}>Previous Month</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setDateFilterType("this_year")}>This Year</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setDateFilterType("custom")}>Custom Range...</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {(globalFilter || dateFilterType !== "all") && (
            <Button 
              variant="ghost" 
              onClick={() => {
                setGlobalFilter("");
                setDateFilterType("all");
                setDateRange(undefined);
              }}
            >
              <FilterX className="mr-2 h-4 w-4" /> Clear
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-md border bg-background/50 backdrop-blur-sm shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  )
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            <AnimatePresence>
              {table.getRowModel().rows?.length ? (
                table.getRowModel().rows.map((row) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={cn(
                      "border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted",
                      "group"
                    )}
                  >
                    {row.getVisibleCells().map((cell) => (
                      <TableCell key={cell.id} className="py-3">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </TableCell>
                    ))}
                  </motion.tr>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={columns.length} className="h-24 text-center">
                    No orders found.
                  </TableCell>
                </TableRow>
              )}
            </AnimatePresence>
          </TableBody>
        </Table>
      </div>
      
      <div className="flex items-center justify-end space-x-2 py-4">
        <div className="flex-1 text-sm text-muted-foreground">
          Showing {table.getRowModel().rows.length} of {filteredOrders.length} orders
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.previousPage()}
          disabled={!table.getCanPreviousPage()}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => table.nextPage()}
          disabled={!table.getCanNextPage()}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
