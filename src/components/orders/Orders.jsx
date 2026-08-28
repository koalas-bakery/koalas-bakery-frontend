"use client";

import { CheckCircle, ChefHat, PackageSearch, Truck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ordersApi } from "@/lib/api";

export default function OrderStatusPage() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState(null);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState({ customerName: "", phone: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const findOrders = async (customerName, phone) => {
    setLoading(true);
    setError("");
    try {
      const customerOrders = await ordersApi.listForCustomer(customerName, phone);
      setOrders(customerOrders);
      setOrder(customerOrders[0] || null);
    } catch {
      setOrders([]);
      setOrder(null);
      setError("We could not find orders for those details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const customerName = searchParams.get("customer_name");
    const phone = searchParams.get("phone");
    if (customerName && phone) {
      queueMicrotask(() => findOrders(customerName, phone));
    }
  }, [searchParams]);

  const orderNumber = order?.order_number || "Order";
  const statusSteps = { placed: 1, preparing: 2, completed: 4, cancelled: 1 };
  const currentStep = statusSteps[order?.status] || 1;

  const steps = [
    { id: 1, label: "Order Placed", icon: PackageSearch },
    { id: 2, label: "Baking Now", icon: ChefHat },
    { id: 3, label: "Out for Delivery", icon: Truck },
    { id: 4, label: "Delivered", icon: CheckCircle },
  ];

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#FDFDFD] p-6">
      <div className="w-full max-w-2xl rounded-3xl bg-[#F8F3EE] p-8 md:p-12 text-center shadow-sm">
        <h1 className="mb-2 font-display text-3xl font-bold text-[#7C5B5E]">
          Track Your Order
        </h1>
        <p className="mb-12 font-bold text-[#7C5B5E]/60">
          Order ID: {orderNumber}
        </p>
        <form
          className="mb-8 flex flex-col gap-3 text-left sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            findOrders(form.customerName, form.phone);
          }}
        >
          <input
            required
            placeholder="Customer name"
            value={form.customerName}
            onChange={(event) =>
              setForm({ ...form, customerName: event.target.value })
            }
            className="min-w-0 flex-1 rounded-xl border-2 border-[#DBE4EA] bg-white px-4 py-3 text-[#7C5B5E]"
          />
          <input
            required
            placeholder="+923XXXXXXXXX"
            value={form.phone}
            onChange={(event) => setForm({ ...form, phone: event.target.value })}
            className="min-w-0 flex-1 rounded-xl border-2 border-[#DBE4EA] bg-white px-4 py-3 text-[#7C5B5E]"
          />
          <Button type="submit" disabled={loading}>
            {loading ? "Searching..." : "Find Orders"}
          </Button>
        </form>
        {error && <p className="mb-6 font-bold text-red-600">{error}</p>}

        {/* Progress Tracker */}
        <div className="relative mb-12 flex justify-between">
          {/* Background Track line */}
          <div className="absolute left-0 top-1/2 -z-10 h-1 w-full -translate-y-1/2 bg-[#DBE4EA]" />

          {/* Active Track line (adjust width based on currentStep) */}
          <div
            className="absolute left-0 top-1/2 -z-10 h-1 -translate-y-1/2 bg-[#FF8370] transition-all duration-500"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />

          {steps.map((step) => {
            const Icon = step.icon;
            const isActive = step.id <= currentStep;
            const isCurrent = step.id === currentStep;

            return (
              <div key={step.id} className="flex flex-col items-center gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-4 transition-colors duration-300 ${
                    isActive
                      ? "border-[#FF8370] bg-[#FF8370] text-white"
                      : "border-[#DBE4EA] bg-white text-[#DBE4EA]"
                  } ${isCurrent ? "scale-110 shadow-lg shadow-[#FF8370]/30" : ""}`}
                >
                  <Icon size={20} strokeWidth={isActive ? 3 : 2} />
                </div>
                <span
                  className={`text-xs font-bold md:text-sm ${
                    isActive ? "text-[#7C5B5E]" : "text-[#7C5B5E]/40"
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-8 rounded-2xl bg-white p-6 text-left border-2 border-[#DBE4EA]/50">
          <h3 className="mb-2 font-bold text-[#7C5B5E]">Estimated Delivery</h3>
          <p className="text-2xl font-bold text-[#FF8370]">
            Today, 4:30 PM - 5:00 PM
          </p>
        </div>
        {orders.length > 1 && (
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {orders.map((customerOrder) => (
              <button
                key={customerOrder.id}
                onClick={() => setOrder(customerOrder)}
                className="rounded-full border-2 border-[#DBE4EA] px-3 py-2 text-xs font-bold text-[#7C5B5E]"
              >
                {customerOrder.order_number}
              </button>
            ))}
          </div>
        )}
        {order?.items?.length > 0 && (
          <div className="mt-6 rounded-2xl bg-white p-5 text-left">
            <h2 className="mb-3 font-bold text-[#7C5B5E]">Order items</h2>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={`${item.product_id}-${item.size || ""}`}
                  className="flex justify-between text-sm font-semibold text-[#7C5B5E]/80"
                >
                  <span>
                    {item.product?.name || "Bakery item"}
                    {item.size ? ` (${item.size})` : ""} × {item.quantity}
                  </span>
                  <span>Rs. {(item.price_at_time * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8">
          <Link href="/">
            <Button
              variant="ghost"
              className="font-bold text-[#7C5B5E] hover:bg-[#DBE4EA]/30"
            >
              Return to Menu
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
