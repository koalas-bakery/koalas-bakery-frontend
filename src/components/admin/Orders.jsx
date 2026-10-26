"use client";

import { useMemo, useState } from "react";
import { toast } from "@/components/ui/toast";
import { ApiError, adminApi } from "@/helpers/api";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ORDER_STATUSES = [
  { label: "Placed" },
  { label: "Preparing" },
  { label: "Out for delivery" },
  { label: "Delivered" },
  { label: "Cancelled" },
  { label: "Returned/Refunded" },
];

const STATUS_COLORS = {
  Placed: "bg-sky-100 text-sky-800 border-sky-200",
  Preparing: "bg-amber-100 text-amber-800 border-amber-200",
  "Out for delivery": "bg-indigo-100 text-indigo-800 border-indigo-200",
  Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
  "Returned/Refunded": "bg-slate-100 text-slate-700 border-slate-200",
};

export default function OrdersTab({ orders, onOrdersChange, onLogout }) {
  const [sortOrder, setSortOrder] = useState("Newest First");
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [updatingOrders, setUpdatingOrders] = useState(new Set());

  const filteredAndSortedOrders = useMemo(() => {
    return [...orders]
      .filter(
        (order) =>
          statusFilter === "All statuses" || order.status === statusFilter,
      )
      .sort((a, b) => {
        const timeA = new Date(a.created_at).getTime();
        const timeB = new Date(b.created_at).getTime();

        return sortOrder === "Newest First" ? timeB - timeA : timeA - timeB;
      });
  }, [orders, sortOrder, statusFilter]);

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    const currentOrder = orders.find((order) => order.id === orderId);

    if (
      !currentOrder ||
      currentOrder.status === newStatus ||
      updatingOrders.has(orderId)
    ) {
      return;
    }

    console.log(currentOrder.status, currentOrder);
    console.log(newStatus);

    const previousStatus = currentOrder.status;

    setUpdatingOrders((current) => {
      const next = new Set(current);
      next.add(orderId);
      return next;
    });

    // Optimistic update.
    onOrdersChange((currentOrders) =>
      currentOrders.map((order) =>
        order.id === orderId ? { ...order, status: newStatus } : order,
      ),
    );

    try {
      await adminApi.updateOrderStatus(orderId, newStatus);

      toast.add({
        title: "Order status updated",
        type: "success",
      });
    } catch (error) {
      // Roll back optimistic update.
      onOrdersChange((currentOrders) =>
        currentOrders.map((order) =>
          order.id === orderId ? { ...order, status: previousStatus } : order,
        ),
      );

      if (error instanceof ApiError && error.status === 401) {
        toast.add({
          title: "Admin session expired",
          type: "error",
        });

        onLogout();
        return;
      }

      toast.add({
        title: "Failed to update order status",
        type: "error",
      });
    } finally {
      setUpdatingOrders((current) => {
        const next = new Set(current);
        next.delete(orderId);
        return next;
      });
    }
  };

  return (
    <>
      {/* FILTERS */}
      <div className="flex items-center justify-start gap-2 my-8">
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            position="popper"
            alignItemWithTrigger={false}
            align="start"
          >
            <SelectGroup>
              <SelectItem value="All statuses">All Statuses</SelectItem>

              {ORDER_STATUSES.map((status, index) => (
                <SelectItem key={index} value={status.label}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select value={sortOrder} onValueChange={setSortOrder}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>

          <SelectContent
            position="popper"
            alignItemWithTrigger={false}
            align="start"
          >
            <SelectGroup>
              <SelectItem value="Newest First">Newest First</SelectItem>

              <SelectItem value="Oldest First">Oldest First</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      {/* ORDERS */}
      {filteredAndSortedOrders.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-[#c7c6c6]/60 py-16 text-center text-[#7C5B5E]/80 text-xs sm:text-sm">
          No orders found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 gap-y-12 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 mt-12">
          {filteredAndSortedOrders.map((order, index) => {
            const isUpdating = updatingOrders.has(order.id);

            return (
              <div
                key={index}
                className="relative flex h-full w-full flex-col bg-[#FDFDFD] px-5 py-8 font-mono text-sm text-[#7C5B5E] shadow-[0_-15px_20px_2px_rgba(0,0,0,0.07),_0_20px_20px_2px_rgba(0,0,0,0.07)]"
              >
                {/* TOP DASHED LINE */}
                <div className="pointer-events-none absolute left-0 top-[5px] z-10 h-[1px] w-full overflow-hidden">
                  <svg className="h-full w-full">
                    <line
                      x1="0"
                      y1="0.5"
                      x2="100%"
                      y2="0.5"
                      stroke="#7C5B5E"
                      strokeOpacity="0.3"
                      strokeWidth="1"
                      strokeDasharray="8 4"
                    />
                  </svg>
                </div>

                {/* TOP SCALLOP */}
                <div className="pointer-events-none absolute left-0 top-[1px] h-3 w-full -translate-y-full overflow-hidden">
                  <svg className="h-full w-full">
                    <defs>
                      <pattern
                        id={`scallop-top-${order.id}`}
                        x="0"
                        y="0"
                        width="16"
                        height="12"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 0,0 L 3,0 A 5,5 0 0,0 13,0 L 16,0 L 16,12 L 0,12 Z"
                          fill="#FDFDFD"
                        />
                      </pattern>
                    </defs>

                    <rect
                      width="100%"
                      height="100%"
                      fill={`url(#scallop-top-${order.id})`}
                    />
                  </svg>
                </div>

                {/* HEADER */}
                <div className="flex flex-col items-center text-center">
                  <span className="font-bold uppercase tracking-widest opacity-65 text-xs lg:text-sm">
                    *** KOALA&apos;S BAKERY ***
                  </span>

                  <h2 className="mt-1 text-base sm:text-lg font-bold uppercase tracking-wider">
                    {order.order_number}
                  </h2>

                  <span className="mt-2 text-center font-semibold opacity-70 text-xs lg:text-sm">
                    {new Date(order.created_at).toLocaleString()}
                  </span>
                </div>

                <div className="my-3 sm:my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                {/* CUSTOMER */}
                <div className="flex flex-col space-y-1.5">
                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 font-bold">CUSTOMER:</span>
                    <span className="min-w-0 break-all text-right uppercase">
                      {order.customer_name}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 font-bold">PHONE:</span>
                    <span className="text-right tracking-wider">
                      {order.phone}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 font-bold">EMAIL:</span>
                    <span className="min-w-0 break-all text-right tracking-wider">
                      {order.email}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="shrink-0 font-bold">ADDR:</span>
                    <span className="min-w-0 max-w-[65%] break-all text-right uppercase leading-tight">
                      {order.address}
                    </span>
                  </div>
                </div>

                <div className="my-3 sm:my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                {/* ITEMS */}
                <div className="mb-2 flex items-center font-bold uppercase">
                  <span className="flex-1">ITEM</span>
                  <span className="w-10 text-center">QTY</span>
                  <span className="w-16 text-right">PRICE</span>
                </div>

                <div className="flex flex-col gap-2.5 uppercase opacity-90">
                  {order.order_items?.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-start justify-between gap-2"
                    >
                      <div className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="whitespace-normal">
                          {item.products?.name || item.product_id}
                        </span>

                        {item.product_variants?.size && (
                          <span className="mt-0.5 opacity-90">
                            SIZE: {item.product_variants.size}
                          </span>
                        )}
                      </div>

                      <span className="w-10 shrink-0 text-right font-bold">
                        {item.quantity}
                      </span>

                      <span className="w-16 shrink-0 text-right">
                        {Number(item.price_at_time).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-3 sm:my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                {/* TOTAL */}
                <div className="flex justify-between font-bold">
                  <span>TOTAL DUE:</span>
                  <span>Rs. {Number(order.total_price).toFixed(2)}</span>
                </div>

                <div className="my-3 sm:my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                {/* CONTROLS */}
                <div className="mt-auto flex flex-col gap-4 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold uppercase opacity-70">
                      STATUS:
                    </span>

                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-fredoka font-semibold capitalize tracking-wide ${
                        STATUS_COLORS[order.status] ||
                        "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  <Select
                    value={order.status}
                    disabled={isUpdating}
                    onValueChange={(value) =>
                      handleUpdateOrderStatus(order.id, value)
                    }
                  >
                    <SelectTrigger className="w-full" loading={isUpdating}>
                      <SelectValue />
                    </SelectTrigger>

                    <SelectContent
                      position="popper"
                      alignItemWithTrigger={false}
                      align="start"
                      className="w-(--anchor-width)"
                    >
                      <SelectGroup>
                        {ORDER_STATUSES.map((status, index) => (
                          <SelectItem key={index} value={status.label}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* BOTTOM SCALLOP */}
                <div className="pointer-events-none absolute bottom-[1px] left-0 h-3 w-full translate-y-full overflow-hidden">
                  <svg className="h-full w-full">
                    <defs>
                      <pattern
                        id={`scallop-bottom-${order.id}`}
                        x="0"
                        y="0"
                        width="16"
                        height="12"
                        patternUnits="userSpaceOnUse"
                      >
                        <path
                          d="M 0,0 L 16,0 L 16,12 L 13,12 A 5,5 0 0,0 3,12 L 0,12 Z"
                          fill="#FDFDFD"
                        />
                      </pattern>
                    </defs>

                    <rect
                      width="100%"
                      height="100%"
                      fill={`url(#scallop-bottom-${order.id})`}
                    />
                  </svg>
                </div>

                {/* BOTTOM DASHED LINE */}
                <div className="pointer-events-none absolute bottom-[5px] left-0 z-10 h-[1px] w-full overflow-hidden">
                  <svg className="h-full w-full">
                    <line
                      x1="0"
                      y1="0.5"
                      x2="100%"
                      y2="0.5"
                      stroke="#7C5B5E"
                      strokeOpacity="0.3"
                      strokeWidth="1"
                      strokeDasharray="8 4"
                    />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
