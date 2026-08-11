"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "../home/Cart";

export default function CheckoutPage() {
  const { items } = useCartStore();

  const totalPrice = items.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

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

        <div className="grid gap-8 md:grid-cols-2">
          {/* Form Section */}
          <div className="flex flex-col gap-6 rounded-3xl bg-[#F8F3EE] p-6 md:p-8">
            <h2 className="text-xl font-bold text-[#7C5B5E]">
              Delivery Details
            </h2>

            <div className="flex flex-col gap-4">
              <input
                type="text"
                placeholder="Full Name"
                className="w-full rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
              <input
                type="text"
                placeholder="Phone Number"
                className="w-full rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
              <textarea
                placeholder="Full Delivery Address"
                rows="3"
                className="w-full resize-none rounded-xl border-2 border-[#DBE4EA]/50 bg-white px-4 py-3 text-[#7C5B5E] outline-none focus:border-[#FF8370]"
              />
            </div>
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

              <Link href="/order-status">
                <Button className="w-full cursor-pointer rounded-full bg-[#FF7E6B] px-6 py-6 text-lg font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#FF7E6B]">
                  Confirm Order
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
