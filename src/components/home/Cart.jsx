"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { useEffect } from "react";
import Image from "next/image";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ui/use-toast";

export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      isHydrated: false,
      addToCart: (product) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.id === product.id && i.size === product.size,
          );
          const maxAllowed = Math.min(
            Number.isInteger(product.stock) ? product.stock : Infinity,
            Number.isInteger(product.max_purchasable_limit)
              ? product.max_purchasable_limit
              : product.type === "cake"
                ? 3
                : 20,
          );

          if (existing) {
            if (existing.quantity >= maxAllowed)
              return {
                ...state,
                cartError: "This product has reached its purchase limit.",
              };

            return {
              items: state.items.map((i) =>
                i.id === product.id && i.size === product.size
                  ? { ...i, quantity: i.quantity + 1 }
                  : i,
              ),
            };
          }
          if (maxAllowed < 1)
            return {
              ...state,
              cartError: "This product is currently out of stock.",
            };
          return {
            items: [...state.items, { ...product, quantity: 1 }],
          };
        }),

      updateQuantity: (id, size, type, action) =>
        set((state) => {
          const item = state.items.find(
            (current) => current.id === id && current.size === size,
          );
          const maxAllowed = Math.min(
            Number.isInteger(item?.stock) ? item.stock : Infinity,
            Number.isInteger(item?.max_purchasable_limit)
              ? item.max_purchasable_limit
              : type === "cake"
                ? 3
                : 20,
          );

          return {
            items: state.items
              .map((i) => {
                if (i.id === id && i.size === size) {
                  const newQuantity =
                    action === "increase"
                      ? Math.min(i.quantity + 1, maxAllowed)
                      : i.quantity - 1;
                  return { ...i, quantity: newQuantity };
                }
                return i;
              })
              .filter((i) => i.quantity > 0),
          };
        }),
      clearCart: () => set({ items: [] }),
      clearCartError: () => set({ cartError: null }),
      cartError: null,
    }),
    {
      name: "bakery-cart",
      skipHydration: true,
      partialize: (state) => ({ items: state.items }),
    },
  ),
);

export default function Cart() {
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const isHydrated = useCartStore((state) => state.isHydrated);
  const cartError = useCartStore((state) => state.cartError);
  const clearCartError = useCartStore((state) => state.clearCartError);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    let active = true;

    useCartStore.persist.rehydrate().then(() => {
      if (active) useCartStore.setState({ isHydrated: true });
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!cartError) return;
    toast({
      title: "Cart update failed",
      description: cartError,
      variant: "destructive",
    });
    clearCartError();
  }, [cartError, clearCartError, toast]);

  const visibleItems = isHydrated ? items : [];
  const totalPrice = visibleItems.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

  const totalCartBadgeCount = visibleItems.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );

  return (
    <Sheet>
      <div className="relative group flex items-center justify-center">
        <SheetTrigger className="border border-[#7C5B5E]/10 hover:bg-slate-500/5 transition-colors p-2 rounded-lg">
          <ShoppingCart className="size-5" strokeWidth={1.6} />
          {isHydrated && visibleItems.length > 0 && (
            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF8370] text-[10px] font-bold text-white">
              {totalCartBadgeCount}
            </span>
          )}
        </SheetTrigger>

        {/* 3. Tooltip now sits safely inside the hovered group container */}
        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm opacity-0 pointer-events-none transition-opacity duration-200 delay-0 group-hover:opacity-100 group-hover:delay-[400ms]">
          Cart
        </div>
      </div>

      <SheetContent className="flex flex-col overflow-hidden border-l-[3px] border-[#7C5B5E] bg-[#FDFDFD] p-0">
        <div className="flex h-full flex-col">
          <SheetHeader className="shrink-0 px-6 pb-4 pt-8">
            <SheetTitle className="text-2xl font-bold text-[#7C5B5E] md:text-3xl">
              Cart
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {!isHydrated || visibleItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center">
                <p className="font-semibold text-[#7C5B5E]/60">
                  Your cart is empty.
                </p>
              </div>
            ) : (
              <div className="flex flex-col px-6 pb-6">
                {visibleItems.map((item) => (
                  <div
                    key={`${item.id}-${item.size}`}
                    className="flex items-center gap-4 border-b-2 border-[#DBE4EA]/50 py-5 first:pt-0 last:border-b-0 last:pb-0"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-[#DBE4EA]/50 bg-[#DBE4EA]/30">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover"
                      />
                    </div>

                    <div className="flex flex-1 flex-col overflow-hidden py-0.5">
                      <div>
                        <h4 className="font-display text-base sm:text-lg font-bold leading-tight text-[#7C5B5E] truncate">
                          {item.name}
                        </h4>
                        {/* Only renders for items with a size property (Cakes) */}
                        {item.size && (
                          <div className="mt-1 inline-block whitespace-nowrap rounded-full bg-[#F2E4E3] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#7C5B5E]">
                            {item.size}
                          </div>
                        )}
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex shrink-0 items-center gap-3 rounded-xl border-2 border-[#DBE4EA] px-2 py-1">
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.type,
                                "decrease",
                              )
                            }
                            className="text-[#7C5B5E] transition-colors hover:text-[#FF8370]"
                          >
                            <Minus size={16} />
                          </button>
                          <span className="w-5 text-center text-sm font-bold text-[#7C5B5E]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(
                                item.id,
                                item.size,
                                item.type,
                                "increase",
                              )
                            }
                            className="text-[#7C5B5E] transition-colors hover:text-[#FF8370]"
                          >
                            <Plus size={16} />
                          </button>
                        </div>

                        <p className="font-bold text-[#FF8370] text-sm sm:text-base">
                          Rs. {(item.price * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {isHydrated && visibleItems.length > 0 && (
            <div className="shrink-0 bg-[#FDFDFD] pb-6">
              <div className="mx-6 border-t-2 border-[#DBE4EA]/50 pt-6">
                <div className="mb-6 flex items-center justify-between text-2xl font-bold text-[#7C5B5E]">
                  <span>Total</span>
                  <span className="text-[#FF8370]">
                    Rs. {totalPrice.toFixed(2)}
                  </span>
                </div>
                <Button
                  className="flex-1 w-full cursor-pointer rounded-full bg-[#FF7E6B] px-6 py-6 text-lg font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-[#FF7E6B]"
                  size="lg"
                  onClick={() => router.push("/checkout")}
                >
                  Checkout
                </Button>
              </div>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
