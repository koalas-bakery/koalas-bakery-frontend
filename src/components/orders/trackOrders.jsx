"use client";

import { CheckCircle, ChefHat, PackageSearch, Truck } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ordersApi } from "@/lib/api";
import StatusToast from "@/components/ui/StatusToast";

export default function TrackOrdersPage() {
  const searchParams = useSearchParams();
  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({ orderId: "", phone: "", email: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const findOrder = useCallback(async (orderId, phone, email) => {
    const trimmedOrderId = orderId.trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (!trimmedOrderId || !trimmedPhone || !trimmedEmail) {
      setOrder(null);
      setError("Please enter your order ID, phone number, and email.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const nextOrder = await ordersApi.track({
        order_id: trimmedOrderId,
        phone: trimmedPhone,
        email: trimmedEmail,
      });

      setOrder(nextOrder);
      setNotice({ status: "success", message: "Order found." });
    } catch {
      setOrder(null);
      setError("We could not find an order with those details.");
      setNotice({ status: "error", message: "We could not find an order with those details." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const orderId = searchParams.get("order_id");
    const phone = searchParams.get("phone");
    const email = searchParams.get("email");

    if (orderId && phone && email) {
      queueMicrotask(() => findOrder(orderId, phone, email));
    }
  }, [findOrder, searchParams]);

  const orderNumber = order?.order_number || "Order";
  const statusSteps = {
    placed: 1,
    preparing: 2,
    "out for delivery": 3,
    out_for_delivery: 3,
    "out-for-delivery": 3,
    delivered: 4,
    completed: 4,
    cancelled: 1,
  };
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
          className="mb-8 flex flex-col gap-3 text-left"
          onSubmit={(event) => {
            event.preventDefault();
            findOrder(form.orderId, form.phone, form.email);
          }}
        >
          <div className="grid gap-3 md:grid-cols-3">
            <input
              required
              placeholder="Order ID"
              value={form.orderId}
              onChange={(event) =>
                setForm({ ...form, orderId: event.target.value })
              }
              className="min-w-0 flex-1 rounded-xl border-2 border-[#DBE4EA] bg-white px-4 py-3 text-[#7C5B5E]"
            />
            <input
              required
              placeholder="Phone number"
              value={form.phone}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
              className="min-w-0 flex-1 rounded-xl border-2 border-[#DBE4EA] bg-white px-4 py-3 text-[#7C5B5E]"
            />
            <input
              required
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              className="min-w-0 flex-1 rounded-xl border-2 border-[#DBE4EA] bg-white px-4 py-3 text-[#7C5B5E]"
            />
          </div>
          <Button type="submit" disabled={loading} className="self-start">
            {loading ? "Searching..." : "Find Order"}
          </Button>
        </form>

        {error && <p className="mb-6 font-bold text-red-600">{error}</p>}
        <StatusToast status={notice?.status} message={notice?.message} />

        <div className="relative mb-12 flex justify-between">
          <div className="absolute left-0 top-1/2 -z-10 h-1 w-full -translate-y-1/2 bg-[#DBE4EA]" />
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

        {order?.items?.length > 0 && (
          <div className="mt-6 rounded-2xl bg-white p-5 text-left">
            <h2 className="mb-3 font-bold text-[#7C5B5E]">Order items</h2>
            <div className="space-y-3">
              {order.items.map((item, index) => {
                const productId = item.product_id ?? item.product?.id ?? `unknown-${index}`;
                const sizeValue = item.size ?? "";

                return (
                  <div
                    key={`${productId}-${sizeValue}-${index}`}
                    className="rounded-xl border border-[#DBE4EA] bg-[#F8F3EE] p-3"
                  >
                    <div className="flex justify-between gap-4 text-sm font-semibold text-[#7C5B5E]/80">
                      <span>
                        {item.product?.name || "Bakery item"}
                        {sizeValue ? ` (${sizeValue})` : ""}
                      </span>
                      <span>Rs. {(item.price_at_time * item.quantity).toFixed(2)}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between text-xs font-bold text-[#7C5B5E]/60">
                      <span>Qty: {item.quantity}</span>
                      <span>{item.product?.type || "bakery"}</span>
                    </div>
                  </div>
                );
              })}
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
