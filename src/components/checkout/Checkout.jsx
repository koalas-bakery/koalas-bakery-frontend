"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ordersApi } from "@/lib/api";
import StatusToast from "@/components/ui/StatusToast";
import { useCartStore } from "../home/Cart";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart, isHydrated } = useCartStore();

  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
  });
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState(null);

  const totalPrice = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isHydrated || items.length === 0) {
      setNotice({ status: "error", message: "Your cart is empty." });
      return;
    }

    const customerName = form.customerName.trim();
    const phone = form.phone.trim();
    const email = form.email.trim();
    const address = form.address.trim();

    if (!customerName || customerName.length < 3) {
      setNotice({ status: "error", message: "Please enter your full name." });
      return;
    }

    if (!/^\+923\d{9}$/.test(phone)) {
      setNotice({ status: "error", message: "Enter a valid Pakistani phone number." });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNotice({ status: "error", message: "Please enter a valid email address." });
      return;
    }

    if (!address || address.length < 5) {
      setNotice({ status: "error", message: "Please enter a valid delivery address." });
      return;
    }

    const normalizedItems = items.reduce((accumulator, item) => {
      const productId = item.id;
      const size = typeof item.size === "string" && item.size.trim() ? item.size.trim() : null;
      const quantity = Number(item.quantity) > 0 ? Number(item.quantity) : 0;
      const key = `${productId}-${size ?? ""}`;
      const existing = accumulator.get(key);

      if (existing) {
        existing.quantity += quantity;
        return accumulator;
      }

      accumulator.set(key, {
        productId,
        size,
        quantity,
      });
      return accumulator;
    }, new Map());

    const unavailableItem = items.find((item) => {
      const stock = Number.isInteger(item.stock) ? item.stock : Infinity;
      const limit = Number.isInteger(item.max_purchasable_limit)
        ? item.max_purchasable_limit
        : Infinity;
      return item.quantity > stock || item.quantity > limit;
    });
    if (unavailableItem) {
      setNotice({
        status: "error",
        message: `${unavailableItem.name} is no longer available in that quantity.`,
      });
      return;
    }

    setLoading(true);

    try {
      const result = await ordersApi.create({
        customer_name: customerName,
        phone,
        email,
        address,
        products: [...normalizedItems.values()],
      });

      clearCart();
      setNotice({ status: "success", message: "Order placed successfully." });
      const orderId = result?.order_number || result?.id || "";
      setTimeout(
        () =>
          router.push(
            `/track?order_id=${encodeURIComponent(orderId)}&phone=${encodeURIComponent(phone)}&email=${encodeURIComponent(email)}`,
          ),
        700,
      );
    } catch (err) {
      const message = err?.message || "Order could not be placed.";
      setNotice({ status: "error", message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] p-6 md:p-12">
      <div className="mx-auto max-w-4xl">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-[#7C5B5E] hover:text-[#FF8370]"
        >
          <ChevronLeft size={20} />
          <span className="font-bold">Back to Menu</span>
        </Link>

        <h1 className="mb-8 font-display text-3xl font-bold text-[#7C5B5E] md:text-4xl">
          Checkout
        </h1>

        <form onSubmit={handleSubmit} className="grid gap-8 md:grid-cols-2">
          {/* Form Section */}
          <div className="flex flex-col gap-6 rounded-3xl bg-[#F8F3EE] p-6 md:p-8">
            <h2 className="text-xl font-bold text-[#7C5B5E]">
              Delivery Details
            </h2>

            <div className="flex flex-col gap-4">
              <input
                required
                type="text"
                placeholder="Full Name"
                value={form.customerName}
                onChange={(e) =>
                  setForm({ ...form, customerName: e.target.value })
                }
                className="w-full rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
              <input
                required
                type="text"
                placeholder="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
              <textarea
                required
                placeholder="Full Delivery Address"
                rows="3"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="w-full resize-none rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
            </div>
            <StatusToast status={notice?.status} message={notice?.message} />
          </div>

          {/* Order Summary Section */}
          <div className="flex flex-col rounded-3xl bg-[#F8F3EE] p-6 md:p-8">
            <h2 className="mb-6 text-xl font-bold text-[#7C5B5E]">
              Order Summary
            </h2>

            <div className="flex-1 overflow-y-auto pr-2">
              {items.map((item) => (
                <div
                  key={`${item.id}-${item.size}`}
                  className="mb-4 flex justify-between border-b-2 border-[#DBE4EA]/50 pb-4 last:mb-0 last:border-0 last:pb-0"
                >
                  <div>
                    <p className="font-bold text-[#7C5B5E]">{item.name}</p>
                    <p className="text-sm font-bold text-[#7C5B5E]/60">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <p className="font-bold text-[#FF8370]">
                    Rs. {(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t-2 border-[#DBE4EA] pt-6">
              <div className="mb-6 flex items-center justify-between text-xl font-bold text-[#7C5B5E]">
                <span>Total</span>
                <span className="text-[#FF8370]">
                  Rs. {totalPrice.toFixed(2)}
                </span>
              </div>

              <Button
                type="submit"
                disabled={loading || !isHydrated || items.length === 0}
                className="w-full cursor-pointer rounded-full bg-[#FF7E6B] px-6 py-6 text-lg font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#FF7E6B] disabled:opacity-50"
              >
                {loading ? "Processing..." : "Confirm Order"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
