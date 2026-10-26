"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ordersApi } from "@/helpers/api";
import { toast } from "@/components/ui/toast";
import { Spinner } from "@/components/ui/spinner";

function normalizePhone(value) {
  const clean = value.replace(/[\s()-]/g, "");
  if (/^03\d{9}$/.test(clean)) return `+92${clean.slice(1)}`;
  if (/^923\d{9}$/.test(clean)) return `+${clean}`;
  return clean.trim();
}

const STATUS_COLORS = {
  Placed: "bg-sky-100 text-sky-800 border-sky-200",
  Preparing: "bg-amber-100 text-amber-800 border-amber-200",
  "Out for delivery": "bg-indigo-100 text-indigo-800 border-indigo-200",
  Delivered: "bg-emerald-100 text-emerald-800 border-emerald-200",
  Cancelled: "bg-red-100 text-red-800 border-red-200",
  "Returned/Refunded": "bg-slate-100 text-slate-700 border-slate-200",
};

export default function Track() {
  const searchParams = useSearchParams();

  const [order, setOrder] = useState(null);
  const [form, setForm] = useState({
    orderNumber: "",
    phone: "",
    email: "",
  });
  const [loading, setLoading] = useState(false);

  function showToast({ title, description = "", type = "" } = {}) {
    toast.add({
      title,
      description,
      type,
    });
  }

  const findOrder = useCallback(async (orderId, phone, email) => {
    const trimmedOrderId = orderId.trim();
    const trimmedPhone = normalizePhone(phone);
    const trimmedEmail = email.trim();

    if (!trimmedOrderId || !trimmedPhone || !trimmedEmail) {
      setOrder(null);
      showToast({
        title: "Invalid details",
        description: "Enter your order number, phone, and email.",
        type: "error",
      });
      return;
    }

    setLoading(true);

    try {
      const nextOrder = await ordersApi.track({
        order_number: trimmedOrderId,
        phone: trimmedPhone,
        email: trimmedEmail,
      });

      setOrder(nextOrder);
    } catch {
      setOrder(null);
      showToast({ title: "Order not found", type: "error" });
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

  const receiptItems = order?.order_items ?? [];

  const totalPrice = order ? Number(order.total_price || 0) : 0;

  return (
    <div className="flex min-h-screen items-center justify-center font-fredoka bg-[#FFF5E8] text-bakery-darker px-10 py-28">
      <div className="w-full max-w-5xl">
        <div className="flex flex-col md:flex-row items-center md:items-stretch justify-center gap-8 md:gap-0">
          <div className="flex flex-col justify-center w-full">
            <Link
              href={"/"}
              className="inline-flex items-center justify-center p-3 bg-[#F8aD5DD] text-[#3A2218] rounded-full hover:bg-[#DCEBF3] hover:-rotate-3 hover:shadow-[0_0_15px_rgba(220,235,243,0.6)] cursor-pointer transition-all duration-300 w-fit"
            >
              <ChevronLeft className="size-5" strokeWidth={2.2} />
            </Link>

            <h1 className="mb-6 mt-4 font-dynapuff text-3xl md:text-4xl font-bold">
              Track Your Order
            </h1>

            <form
              className="flex flex-col gap-3 text-left"
              onSubmit={(event) => {
                event.preventDefault();
                findOrder(form.orderNumber, form.phone, form.email);
              }}
            >
              <div className="flex flex-col gap-5 font-medium text-base">
                <input
                  required
                  placeholder="Order number"
                  value={form.orderNumber}
                  onChange={(event) =>
                    setForm({ ...form, orderNumber: event.target.value })
                  }
                  className="w-full rounded-xl bg-[#Fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                />

                <input
                  required
                  placeholder="Phone number"
                  value={form.phone}
                  onChange={(event) =>
                    setForm({ ...form, phone: event.target.value })
                  }
                  className="w-full rounded-xl bg-[#Fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                />

                <input
                  required
                  type="email"
                  placeholder="Email"
                  value={form.email}
                  onChange={(event) =>
                    setForm({ ...form, email: event.target.value })
                  }
                  className="w-full rounded-xl bg-[#Fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                />

                <button
                  disabled={loading}
                  className="inline-block cursor-pointer rounded-xl bg-[#3E2723] px-8 py-3 text-sm md:text-base font-semibold font-fredoka text-white transition-all duration-300 hover:shadow-[0_0_15px_rgba(180,80,20,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none hover:-rotate-1"
                >
                  {loading ? (
                    <Spinner className="size-5 sm:size-6 text-white mx-auto" />
                  ) : (
                    "Find Order"
                  )}
                </button>
              </div>
            </form>
          </div>

          <div className="my-5 h-px w-full bg-bakery-divider/20 md:hidden" />
          <div className="hidden md:block mx-12 w-px bg-bakery-divider/20" />

          {/* Receipt */}
          <div className="flex w-full max-w-[400px] justify-center">
            <div
              key={order?.id || "dummy"}
              className="relative flex h-full w-full max-w-3xl flex-col bg-[#FDFDFD] px-5 py-8 shadow-[0_-15px_20px_2px_rgba(0,0,0,0.07),_0_20px_20px_2px_rgba(0,0,0,0.07)] font-mono text-[#7C5B5E]"
            >
              {/* Top Dashed Line */}
              <div className="absolute top-[5px] left-0 z-10 h-[1px] w-full overflow-hidden pointer-events-none">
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

              {/* Top Scalloped Edge */}
              <div className="absolute left-0 top-[1px] h-3 w-full -translate-y-full overflow-hidden pointer-events-none">
                <svg className="h-full w-full">
                  <defs>
                    <pattern
                      id={`scallop-top-${order?.id || "dummy"}`}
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
                    fill={`url(#scallop-top-${order?.id || "dummy"})`}
                  />
                </svg>
              </div>

              {/* Receipt Header */}
              <div className="flex flex-col items-center text-center">
                <span className="text-xs font-bold uppercase tracking-widest opacity-65">
                  *** KOALA&apos;S BAKERY ***
                </span>

                <h2 className="mt-1 text-lg font-bold uppercase tracking-wider">
                  {order?.order_number || "KB-DDMM-XXXXXX"}
                </h2>

                <span className="mt-2 text-sm font-semibold opacity-70 text-center">
                  {order?.created_at
                    ? new Date(order.created_at).toLocaleString()
                    : "DD-MM-YY, 0:00:00 PM"}
                </span>
              </div>

              <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

              {/* Customer Details */}
              <div className="flex flex-col space-y-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <span className="shrink-0 font-bold">CUSTOMER:</span>
                  <span className="text-right uppercase min-w-0 break-all">
                    {order?.customer_name || "XXXX"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="shrink-0 font-bold">PHONE:</span>
                  <span className="text-right tracking-wider">
                    {order?.phone || "XXXX"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="shrink-0 font-bold">EMAIL:</span>
                  <span className="min-w-0 text-right tracking-wider break-all">
                    {order?.email || "XXXX"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="shrink-0 font-bold">ADDR:</span>
                  <span className="max-w-[65%] text-right uppercase leading-tight min-w-0 break-all">
                    {order?.address || "XXXX"}
                  </span>
                </div>
              </div>

              <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

              {/* Items */}
              <div className="mb-2 flex items-center text-sm font-bold uppercase">
                <span className="flex-1">ITEM</span>
                <span className="w-10 text-center">QTY</span>
                <span className="w-16 text-right">PRICE</span>
              </div>

              <div className="flex flex-col gap-2.5 text-sm uppercase">
                {receiptItems.map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start justify-between gap-2"
                  >
                    <div className="flex flex-1 flex-col leading-tight min-w-0">
                      <span className="truncate whitespace-normal">
                        {item.products?.name || item.product_id}
                      </span>

                      {item.product_variants?.size && (
                        <span className="mt-0.5">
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

              <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

              {/* Total */}
              <div className="flex justify-between text-sm font-bold sm:text-base">
                <span>TOTAL DUE:</span>
                <span>Rs. {totalPrice.toFixed(2)}</span>
              </div>

              <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

              {/* Status */}
              <div className="mt-auto flex flex-col gap-4 pt-2 font-sans">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase opacity-70">
                    STATUS:
                  </span>

                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-fredoka font-semibold capitalize tracking-wide ${
                      STATUS_COLORS[order?.status] ||
                      "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {order?.status || "XXX"}
                  </span>
                </div>
              </div>

              {/* Bottom Scalloped Edge */}
              <div className="absolute bottom-[1px] left-0 h-3 w-full translate-y-full overflow-hidden pointer-events-none">
                <svg className="h-full w-full">
                  <defs>
                    <pattern
                      id={`scallop-bottom-${order?.id || "dummy"}`}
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
                    fill={`url(#scallop-bottom-${order?.id || "dummy"})`}
                  />
                </svg>
              </div>

              {/* Bottom Dashed Line */}
              <div className="absolute bottom-[5px] left-0 z-10 h-[1px] w-full overflow-hidden pointer-events-none">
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
          </div>
        </div>
      </div>
    </div>
  );
}
