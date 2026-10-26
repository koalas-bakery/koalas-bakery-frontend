"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { ordersApi, ApiError } from "@/helpers/api";
import { useShopStore } from "@/stores/useShopStore";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

const lineKey = (productId, variantId) => `${productId}:${variantId}`;
const cartKey = (cart) =>
  JSON.stringify(
    [...cart]
      .map(({ productId, variantId, quantity }) => [
        productId,
        variantId,
        quantity,
      ])
      .sort((a, b) => `${a[0]}:${a[1]}`.localeCompare(`${b[0]}:${b[1]}`)),
  );

function notify(message, type = "error") {
  toast.add({ title: message, type });
}

function normalizePhone(value) {
  const clean = value.replace(/[\s()-]/g, "");
  if (/^03\d{9}$/.test(clean)) return `+92${clean.slice(1)}`;
  if (/^923\d{9}$/.test(clean)) return `+${clean}`;
  return clean.trim();
}

function orderErrorMessage(error) {
  if (!(error instanceof ApiError)) {
    return "An unexpected error occurred. Check your order status before retrying.";
  }

  switch (error.code) {
    case "INSUFFICIENT_STOCK":
    case "OUT_OF_STOCK":
      return "Some items no longer have enough stock.";
    case "PRODUCT_INACTIVE":
    case "VARIANT_INACTIVE":
    case "PRODUCT_UNAVAILABLE":
    case "VARIANT_UNAVAILABLE":
    case "VARIANT_NOT_FOUND":
    case "INVALID_PRODUCT_VARIANT":
      return "One or more items are no longer available.";
    case "QUANTITY_LIMIT_EXCEEDED":
      return "One or more items exceed their purchase limit.";
    case "INVALID_QUANTITY":
    case "DUPLICATE_VARIANT":
      return "Your cart contains invalid items.";
    case "INVALID_ORDER":
      return "Your order details were rejected. Please review the form.";
    case "NETWORK_ERROR":
    case "INVALID_RESPONSE":
      return "The order may have been received. Check your order status before retrying.";
    default:
      return error.status >= 500
        ? "The server encountered a problem. Check your order status before retrying."
        : error.message || "Unable to place your order.";
  }
}

export default function Checkout() {
  const cart = useShopStore((state) => state.cart);
  const cartQuote = useShopStore((state) => state.cartQuote);
  const cartQuoteLoading = useShopStore((state) => state.cartQuoteLoading);
  const cartQuoteError = useShopStore((state) => state.cartQuoteError);
  const fetchCartQuote = useShopStore((state) => state.fetchCartQuote);
  const clearCart = useShopStore((state) => state.clearCart);

  const [hydrated, setHydrated] = useState(false);
  const [quoteVerified, setQuoteVerified] = useState(false);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [outcomeUnknown, setOutcomeUnknown] = useState(false);
  const [form, setForm] = useState({
    customerName: "",
    phone: "",
    email: "",
    address: "",
  });

  const startedRef = useRef(false);
  const submittingRef = useRef(false);
  const verificationAttemptRef = useRef(0);
  const placedRef = useRef(false);

  useEffect(() => {
    const sync = () => setHydrated(useShopStore.persist.hasHydrated());
    sync();
    return useShopStore.persist.onFinishHydration(sync);
  }, []);

  const verifyCart = useCallback(async () => {
    if (submittingRef.current) return;

    const snapshot = useShopStore.getState().cart;
    const attempt = ++verificationAttemptRef.current;

    setQuoteVerified(false);

    if (!snapshot.length) return;

    setChecking(true);

    try {
      const freshItems = await fetchCartQuote();

      if (attempt !== verificationAttemptRef.current) return;

      const state = useShopStore.getState();

      if (!state.cartQuoteLoaded || state.cartQuoteError) {
        notify("Couldn't verify your current cart. Please try again.");
        return;
      }

      const expected = new Map(
        snapshot.map((item) => [
          lineKey(item.productId, item.variantId),
          item.quantity,
        ]),
      );

      const received = new Set();

      const validResponse =
        Array.isArray(freshItems) &&
        freshItems.length === expected.size &&
        freshItems.every((item) => {
          const key = lineKey(item?.product_id, item?.product_variant_id);
          const expectedQty = expected.get(key);

          if (
            received.has(key) ||
            expectedQty === undefined ||
            item.quantity !== expectedQty
          ) {
            return false;
          }

          received.add(key);
          return true;
        });

      if (!validResponse) {
        notify("Couldn't verify your order information. Please try again.");
        return;
      }

      setQuoteVerified(true);

      if (freshItems.some((item) => item.status !== "AVAILABLE")) {
        notify("Some items are unavailable or exceed stock limits.");
      }
    } catch (error) {
      console.error("Checkout quote failed:", error);

      if (attempt === verificationAttemptRef.current) {
        notify("Couldn't verify current prices and stock. Please try again.");
      }
    } finally {
      if (attempt === verificationAttemptRef.current) {
        setChecking(false);
      }
    }
  }, [fetchCartQuote]);

  // One fresh quote on checkout entry, not on every cart mutation.
  useEffect(() => {
    if (!hydrated || startedRef.current || cart.length === 0) return;

    startedRef.current = true;
    void verifyCart();
  }, [hydrated, cart.length, verifyCart]);

  const currentKey = useMemo(() => cartKey(cart), [cart]);
  const quoteByKey = useMemo(
    () =>
      new Map(
        cartQuote.map((i) => [lineKey(i.product_id, i.product_variant_id), i]),
      ),
    [cartQuote],
  );

  const items = useMemo(
    () =>
      cart.map((entry) => {
        const quote = quoteByKey.get(lineKey(entry.productId, entry.variantId));
        const price = Number(quote?.variant?.price);
        const stock = Number(quote?.variant?.stock);
        const limit = Number(quote?.variant?.max_purchasable_limit);
        const priceValid =
          quote?.variant && Number.isFinite(price) && price >= 0;
        const limitsValid =
          Number.isSafeInteger(stock) &&
          stock >= 0 &&
          Number.isSafeInteger(limit) &&
          limit > 0;
        const quantityValid =
          Number.isSafeInteger(entry.quantity) && entry.quantity > 0;
        const available =
          quote?.status === "AVAILABLE" &&
          priceValid &&
          limitsValid &&
          quantityValid &&
          entry.quantity <= Math.min(stock, limit);
        return {
          ...entry,
          name: quote?.product?.name || "Unavailable product",
          size: quote?.variant?.size || "",
          price: priceValid ? price : null,
          lineTotal:
            priceValid && quantityValid
              ? Math.round(price * entry.quantity * 100) / 100
              : null,
          status: quote?.status ?? "UNAVAILABLE",
          available,
        };
      }),
    [cart, quoteByKey],
  );

  const allValid =
    quoteVerified &&
    items.length > 0 &&
    items.every((item) =>
      quoteByKey.has(lineKey(item.productId, item.variantId)),
    );
  const totalKnown = items.every((item) => item.lineTotal !== null);
  const total = items.reduce((sum, item) => sum + (item.lineTotal ?? 0), 0);
  const busy = checking || cartQuoteLoading || submitting;

  const updateForm = (field, value) =>
    setForm((previous) => ({ ...previous, [field]: value }));

  async function handleSubmit(event) {
    event.preventDefault();
    if (submittingRef.current || placedRef.current || outcomeUnknown) return;
    if (!hydrated || busy) {
      notify("Your order is still being verified.");
      return;
    }
    if (!allValid || cartQuoteError) {
      notify(
        "Your cart must be verified before ordering. Refresh the order summary.",
      );
      return;
    }

    const customerName = form.customerName.trim();
    const phone = normalizePhone(form.phone);
    const email = form.email.trim().toLowerCase();
    const address = form.address.trim();
    if (customerName.length < 3) return notify("Please enter your full name.");
    if (!/^\+923\d{9}$/.test(phone))
      return notify("Enter a valid Pakistani mobile number (03XXXXXXXXX).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return notify("Please enter a valid email address.");
    if (address.length < 5)
      return notify("Please enter your full delivery address.");

    // Freeze the submission's cart. A quote is not an inventory reservation;
    // the server must independently validate and place the order atomically.
    const snapshotKey = currentKey;
    const orderItems = cart.map(({ productId, variantId, quantity }) => ({
      product_id: productId,
      product_variant_id: variantId,
      quantity,
    }));
    const seen = new Set();
    if (
      orderItems.some((item) => {
        const key = lineKey(item.product_id, item.product_variant_id);
        if (seen.has(key)) return true;
        seen.add(key);
        return !Number.isSafeInteger(item.quantity) || item.quantity <= 0;
      })
    )
      return notify("Your cart contains invalid or duplicate items.");

    submittingRef.current = true;
    setSubmitting(true);
    let requestStarted = false;
    try {
      if (cartKey(useShopStore.getState().cart) !== snapshotKey) {
        notify("Your cart changed. Refresh the order summary before ordering.");
        return;
      }
      requestStarted = true;
      const result = await ordersApi.create({
        customer_name: customerName,
        phone,
        email,
        address,
        products: orderItems,
      });
      if (
        typeof result?.order_number !== "string" ||
        !result.order_number.trim()
      ) {
        setOutcomeUnknown(true);
        notify(
          "The order response was incomplete. Check your order status before trying again.",
        );
        return;
      }
      placedRef.current = true;
      // Don't delete new items if something changed the cart during the request.
      if (cartKey(useShopStore.getState().cart) === snapshotKey) clearCart();
      toast.add({
        title: "Order placed successfully!",
        description:
          result.warning ||
          "Order Number has been sent to your email address, use it to track your order.",
        type: "success",
      });
    } catch (error) {
      console.error("Order submission failed:", error);
      const ambiguous =
        requestStarted &&
        (!(error instanceof ApiError) ||
          error.code === "NETWORK_ERROR" ||
          error.code === "INVALID_RESPONSE" ||
          error.status >= 500);
      if (ambiguous) setOutcomeUnknown(true);
      notify(orderErrorMessage(error));
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center font-fredoka bg-[#FFF5E8] text-bakery-darker px-10 py-28">
      {!hydrated || (checking && cart.length === 0) ? (
        <div className="flex h-full items-center justify-center">
          <Spinner className="size-6 sm:size-7 text-bakery-darkest" />
        </div>
      ) : cart.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center">
          <p className="font-semibold text-[#7C5B5E]/60">Your cart is empty.</p>
        </div>
      ) : (
        <div className="w-full max-w-5xl">
          <div className="flex flex-col items-center justify-center gap-8 md:flex-row md:items-stretch md:gap-0">
            <div className="flex w-full flex-col justify-center">
              <Link
                href="/"
                aria-label="Back to menu"
                className="inline-flex items-center justify-center p-3 bg-[#F8aD5DD] text-[#3A2218] rounded-full hover:bg-[#DCEBF3] hover:-rotate-3 hover:shadow-[0_0_15px_rgba(220,235,243,0.6)] cursor-pointer transition-all duration-300 w-fit"
              >
                <ChevronLeft className="size-5" strokeWidth={2} />
              </Link>

              <h1 className="mb-6 mt-4 font-dynapuff text-3xl md:text-4xl font-bold">
                Checkout
              </h1>

              <form onSubmit={handleSubmit} className="flex flex-col gap-3">
                <div className="flex flex-col gap-3 font-medium text-base">
                  <input
                    required
                    autoComplete="name"
                    maxLength={120}
                    type="text"
                    placeholder="Full Name"
                    aria-label="Full Name"
                    value={form.customerName}
                    onChange={(e) => updateForm("customerName", e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-xl bg-[#fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                  <input
                    required
                    autoComplete="tel"
                    inputMode="tel"
                    maxLength={24}
                    type="tel"
                    placeholder="Phone Number"
                    aria-label="Phone Number"
                    value={form.phone}
                    onChange={(e) => updateForm("phone", e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-xl bg-[#fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                  <input
                    required
                    autoComplete="email"
                    maxLength={254}
                    type="email"
                    placeholder="Email Address"
                    aria-label="Email Address"
                    value={form.email}
                    onChange={(e) => updateForm("email", e.target.value)}
                    disabled={submitting}
                    className="w-full rounded-xl bg-[#fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                  <textarea
                    required
                    autoComplete="street-address"
                    maxLength={1000}
                    placeholder="Full Delivery Address"
                    aria-label="Full Delivery Address"
                    rows={3}
                    value={form.address}
                    onChange={(e) => updateForm("address", e.target.value)}
                    disabled={submitting}
                    className="resize-none w-full rounded-xl bg-[#fff] px-4 py-3 outline-none transition-all focus:ring-2 focus:ring-[#c7c6c6]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={
                    !allValid ||
                    busy ||
                    Boolean(cartQuoteError) ||
                    outcomeUnknown ||
                    placedRef.current
                  }
                  className="inline-block cursor-pointer rounded-xl bg-[#3E2723] px-8 py-3 text-sm md:text-base font-semibold font-fredoka text-white transition-all duration-300 hover:shadow-[0_0_15px_rgba(180,80,20,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none hover:-rotate-1"
                >
                  {submitting ? (
                    <Spinner className="size-5 sm:size-6 text-white mx-auto" />
                  ) : (
                    "Place Order"
                  )}
                </button>
              </form>
            </div>

            <div className="my-5 h-px w-full bg-bakery-divider/20 md:hidden" />
            <div className="hidden md:block mx-12 w-px bg-bakery-divider/20" />

            <div className="flex w-full max-w-[400px] items-center justify-center">
              <div className="relative flex h-fit w-full max-w-3xl flex-col bg-[#FDFDFD] px-5 py-8 shadow-[0_-15px_20px_2px_rgba(0,0,0,0.07),_0_20px_20px_2px_rgba(0,0,0,0.07)] font-mono text-[#7C5B5E]">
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
                        id="scallop-top"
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

                    <rect width="100%" height="100%" fill="url(#scallop-top)" />
                  </svg>
                </div>

                {/* Receipt Header */}
                <div className="flex flex-col items-center text-center">
                  <span className="text-xs font-bold uppercase tracking-widest opacity-65">
                    *** KOALA&apos;S BAKERY ***
                  </span>

                  <h2 className="mt-1 text-lg font-bold uppercase tracking-wider">
                    KB-DDMM-XXXXXX
                  </h2>
                </div>

                <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                <div className="flex flex-col space-y-1.5 text-sm">
                  {[
                    ["CUSTOMER:", form.customerName || "XXXX"],
                    ["PHONE:", form.phone || "XXXX"],
                    ["EMAIL:", form.email || "XXXX"],
                    ["ADDR:", form.address || "XXXX"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4">
                      <span className="shrink-0 font-bold">{label}</span>
                      <span className="min-w-0 break-words text-right">
                        {value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                {/* Items */}
                <div className="mb-2 flex items-center text-sm font-bold uppercase">
                  <span className="flex-1">ITEM</span>
                  <span className="w-10 text-center">QTY</span>
                  <span className="w-16 text-right">PRICE</span>
                </div>

                <div className="flex flex-col gap-2.5 text-sm uppercase">
                  {items.map((item) => (
                    <div
                      key={lineKey(item.productId, item.variantId)}
                      className="flex items-start justify-between gap-2"
                    >
                      <div className="flex min-w-0 flex-1 flex-col leading-tight">
                        <span className="break-words">{item.name}</span>
                        {item.size && (
                          <span className="mt-0.5">SIZE: {item.size}</span>
                        )}
                      </div>

                      <span className="w-10 shrink-0 text-right font-bold">
                        {item.quantity}
                      </span>

                      <span className="w-16 shrink-0 text-right">
                        {item.price === null ? "—" : item.price.toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

                <div className="flex justify-between text-sm font-bold sm:text-base">
                  <span>TOTAL DUE:</span>
                  <span>
                    {totalKnown ? `Rs. ${total.toFixed(2)}` : "Unavailable"}
                  </span>
                </div>

                {/* Bottom Scalloped Edge */}
                <div className="absolute bottom-[1px] left-0 h-3 w-full translate-y-full overflow-hidden pointer-events-none">
                  <svg className="h-full w-full">
                    <defs>
                      <pattern
                        id="scallop-bottom"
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
                      fill="url(#scallop-bottom)"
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
      )}
    </div>
  );
}
