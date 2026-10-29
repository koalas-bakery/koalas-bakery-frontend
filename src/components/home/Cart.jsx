"use client";

import Image from "next/image";
import { ShoppingCart, Plus, Minus, RefreshCw } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { useShopStore } from "@/stores/useShopStore";
import { useEffect, useMemo, useState } from "react";
import { Spinner } from "../ui/spinner";

const R2_URL = process.env.NEXT_PUBLIC_R2_URL?.replace(/\/$/, "");
const lineKey = (productId, variantId) => `${productId}:${variantId}`;

// One initial quote per browser page load, even if this component remounts
// during client-side navigation. Checkout requests its own fresh quote.
let initialQuoteStarted = false;

const messages = {
  PRODUCT_NOT_FOUND:
    "Product information is unavailable. Please reopen its product page.",
  PRODUCT_UNAVAILABLE: "This product is no longer available.",
  VARIANT_NOT_FOUND: "This product option is no longer available.",
  VARIANT_UNAVAILABLE: "This product option is no longer available.",
  OUT_OF_STOCK: "This item is out of stock.",
  INSUFFICIENT_STOCK: "There isn't enough stock available.",
  QUANTITY_LIMIT_EXCEEDED: "The maximum purchase limit has been reached.",
  INVALID_QUANTITY: "Invalid quantity. Please try again.",
};

function notifyError(
  error,
  fallback = "Couldn't update your cart. Please try again.",
) {
  toast.add({ title: messages[error?.code] ?? fallback, type: "error" });
}

export default function Cart() {
  const router = useRouter();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const cart = useShopStore((state) => state.cart);
  const productSummaries = useShopStore((state) => state.productSummaries);
  const productDetailsById = useShopStore((state) => state.productDetailsById);
  const cartQuote = useShopStore((state) => state.cartQuote);
  const cartQuoteLoading = useShopStore((state) => state.cartQuoteLoading);
  const cartQuoteError = useShopStore((state) => state.cartQuoteError);
  const incrementQuantity = useShopStore((state) => state.incrementQuantity);
  const decrementQuantity = useShopStore((state) => state.decrementQuantity);
  const fetchCartQuote = useShopStore((state) => state.fetchCartQuote);

  useEffect(() => {
    const syncHydration = () =>
      setIsHydrated(useShopStore.persist.hasHydrated());
    syncHydration();
    const unsubscribe = useShopStore.persist.onFinishHydration(syncHydration);
    return unsubscribe;
  }, []);

  // Quote the persisted cart once after hydration. Deliberately do NOT
  // depend on `cart`: all later cart edits are projected locally by Zustand.
  useEffect(() => {
    if (!isHydrated || initialQuoteStarted) return;
    initialQuoteStarted = true;

    fetchCartQuote().catch((error) => {
      console.error("Initial cart quote failed:", error);
      notifyError(
        error,
        "Couldn't load current cart prices. Retry from your cart.",
      );
    });
  }, [isHydrated, fetchCartQuote]);

  const quoteByKey = useMemo(
    () =>
      new Map(
        cartQuote.map((item) => [
          lineKey(item.product_id, item.product_variant_id),
          item,
        ]),
      ),
    [cartQuote],
  );
  const summariesById = useMemo(
    () => new Map(productSummaries.map((product) => [product.id, product])),
    [productSummaries],
  );

  const visibleItems = useMemo(
    () =>
      cart.map((entry) => {
        const quote = quoteByKey.get(lineKey(entry.productId, entry.variantId));
        const fullProduct = productDetailsById[entry.productId];
        const fullVariant = fullProduct?.product_variants?.find(
          (variant) => variant.id === entry.variantId,
        );
        const product =
          quote?.product ??
          fullProduct ??
          summariesById.get(entry.productId) ??
          null;
        const variant = quote?.variant ?? fullVariant ?? null;
        const price = Number(variant?.price);
        const hasPrice = Number.isFinite(price) && price >= 0;
        const stock = Number(variant?.stock);
        const limit = Number(variant?.max_purchasable_limit);
        const maxQuantity =
          Number.isSafeInteger(stock) && Number.isSafeInteger(limit)
            ? Math.max(0, Math.min(stock, limit))
            : 0;
        const status = quote?.status ?? "UNAVAILABLE";
        const available =
          status === "AVAILABLE" && hasPrice && entry.quantity <= maxQuantity;

        return {
          ...entry,
          product,
          variant,
          status,
          available,
          maxQuantity,
          hasPrice,
          lineTotal: hasPrice
            ? Math.round(price * entry.quantity * 100) / 100
            : null,
          // Store increases require full details, not merely a displayable quote.
          canIncrease:
            available &&
            Boolean(fullVariant) &&
            fullProduct?.is_active !== false &&
            fullVariant.is_active !== false &&
            entry.quantity < maxQuantity,
        };
      }),
    [cart, quoteByKey, productDetailsById, summariesById],
  );

  const badgeCount = cart.reduce((total, item) => total + item.quantity, 0);
  const allPricesKnown = visibleItems.every((item) => item.hasPrice);
  const totalPrice = visibleItems.reduce(
    (total, item) => total + (item.lineTotal ?? 0),
    0,
  );
  const canCheckout =
    isHydrated &&
    cart.length > 0 &&
    !cartQuoteLoading &&
    !cartQuoteError &&
    allPricesKnown &&
    visibleItems.every((item) => item.available);

  function updateQuantity(action, productId, variantId) {
    try {
      action(productId, variantId);
    } catch (error) {
      notifyError(error);
    }
  }

  function proceedToCheckout() {
    if (canCheckout) {
      setIsOpen(false);
      router.push("/checkout");
      return;
    }

    if (cartQuoteLoading) {
      toast.add({ title: "Cart information is still loading.", type: "error" });
    } else if (
      cartQuoteError ||
      !allPricesKnown ||
      visibleItems.some((item) => !item.variant)
    ) {
      toast.add({
        title:
          "Some cart details are unavailable. Refresh your cart and try again.",
        type: "error",
      });
    } else {
      toast.add({
        title: "Resolve unavailable items before checkout.",
        type: "error",
      });
    }
  }

  return (
    <Drawer open={isOpen} onOpenChange={setIsOpen} swipeDirection="right">
      <DrawerTrigger className="relative inline-flex items-center justify-center p-3 text-[#3A2218] rounded-full hover:bg-[#FFDC82] hover:-rotate-3 hover:shadow-[0_0_15px_rgba(255,203,89,0.5)] cursor-pointer transition-all duration-300">
        <ShoppingCart className="size-5" strokeWidth={2} />
        {isHydrated && badgeCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFCB59] text-[12px] font-bold text-[#5D2B1C]">
            {badgeCount > 99 ? "99+" : badgeCount}
          </span>
        )}
      </DrawerTrigger>

      <DrawerContent className={"font-fredoka text-[#5D2B1C] bg-[#fff]"}>
        <DrawerHeader>
          <DrawerTitle className="my-3 sm:m-3 font-dynapuff text-3xl font-bold text-bakery-darker">
            Cart
          </DrawerTitle>
        </DrawerHeader>

        <div className="flex-1 overflow-y-auto overflow-x-hidden font-fredoka">
          {!isHydrated || cartQuoteLoading ? (
            <div className="flex h-full items-center justify-center">
              <Spinner className="size-6 text-bakery-darkest" />
            </div>
          ) : cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center">
              <p className="font-medium text-base text-bakery-divider">
                Your cart is empty.
              </p>
            </div>
          ) : (
            <div className="flex flex-col pl-3 pr-5 sm:px-5 mt-4">
              {visibleItems.map((item) => {
                return (
                  <div
                    key={lineKey(item.productId, item.variantId)}
                    className="grid grid-cols-[auto_1fr] items-start gap-4 border-b border-[#c7c6c6]/50 py-3 first:pt-0 last:border-b-0 last:pb-0"
                  >
                    <div className="relative h-18 sm:h-full aspect-square shrink-0 overflow-hidden">
                      <Image
                        src={`${process.env.NEXT_PUBLIC_R2_URL}/${item.product?.image_key}`}
                        alt={item.product?.name}
                        fill
                        sizes="1px"
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-col gap-2 w-full min-w-0">
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <h4 className="text-base sm:text-lg font-dynapuff font-semibold leading-tight text-bakery-darker truncate w-full">
                          {item.product?.name}
                        </h4>

                        {item.variant?.size && (
                          <span className="w-fit rounded-full px-2.5 py-0.5 sm:text-sm text-xs font-medium transition-all duration-200 bg-[#FFE49E] text-bakery-darkest">
                            {item.variant?.size}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex shrink-0 items-center justify-center gap-1">
                          <button
                            type="button"
                            aria-label={`Decrease ${item.product?.name ?? "item"} quantity`}
                            onClick={() =>
                              updateQuantity(
                                decrementQuantity,
                                item.productId,
                                item.variantId,
                              )
                            }
                            className="inline-flex items-center justify-center rounded-full p-2 text-bakery-darkest transition-colors duration-200 hover:bg-[#FCE8E1] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent select-none"
                          >
                            <Minus className="size-4" strokeWidth={1.5} />
                          </button>
                          <span className="w-4 text-center text-sm font-medium leading-tight">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Increase ${item.product?.name ?? "item"} quantity`}
                            disabled={!item.canIncrease}
                            onClick={() =>
                              updateQuantity(
                                incrementQuantity,
                                item.productId,
                                item.variantId,
                              )
                            }
                            className="inline-flex items-center justify-center rounded-full p-2 text-bakery-darkest transition-colors duration-200 hover:bg-[#DCEBF3] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent select-none"
                          >
                            <Plus className="size-4" strokeWidth={1.5} />
                          </button>
                        </div>

                        <p className="shrink-0 font-semibold font-mediuma text-base sm:text-base">
                          {item.lineTotal === null
                            ? "Price unavailable"
                            : `Rs. ${item.lineTotal.toFixed(2)}`}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {isHydrated && cart.length > 0 && (
          <DrawerFooter>
            <div className="w-full pt-4 flex flex-col gap-5">
              <div className="flex items-center justify-between font-dynapuff font-semibold text-2xl">
                <span>Total</span>
                <span>
                  {allPricesKnown
                    ? `Rs. ${totalPrice.toFixed(2)}`
                    : "Unavailable"}
                </span>
              </div>

              <button
                type="button"
                onClick={proceedToCheckout}
                className="flex-1 cursor-pointer rounded-xl bg-[#3E2723] px-6 py-3 text-sm md:text-base font-semibold text-white transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(180,80,20,0.6)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none"
              >
                Checkout
              </button>
            </div>
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
}
