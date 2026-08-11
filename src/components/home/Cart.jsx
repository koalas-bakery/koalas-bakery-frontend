"use client";

import { create } from "zustand";
import Image from "next/image";
import { ShoppingCart, Plus, Minus } from "lucide-react";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const PACK_SIZES = { cookie: 5, muffin: 4, brownie: 6, cake: 1 };
const MAX_PACKS = { cookie: 4, muffin: 5, brownie: 4, cake: 3 };

export const useCartStore = create((set) => ({
  items: [],
  addToCart: (product) =>
    set((state) => {
      const existing = state.items.find(
        (i) => i.id === product.id && i.size === product.size,
      );
      const maxAllowed = MAX_PACKS[product.type] || 5;

      if (existing) {
        if (existing.quantity >= maxAllowed) return state;

        return {
          items: state.items.map((i) =>
            i.id === product.id && i.size === product.size
              ? { ...i, quantity: i.quantity + 1 }
              : i,
          ),
        };
      }
      return {
        items: [...state.items, { ...product, quantity: 1 }],
      };
    }),

  updateQuantity: (id, size, type, action) =>
    set((state) => {
      const maxAllowed = MAX_PACKS[type] || 5;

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
}));

export default function Cart() {
  const { items, updateQuantity } = useCartStore();

  const totalPrice = items.reduce((total, item) => {
    return total + item.price * item.quantity;
  }, 0);

  const totalCartBadgeCount = items.reduce(
    (acc, item) => acc + item.quantity,
    0,
  );

  const getItemDetails = (item) => {
    if (item.type === "cake") {
      return item.size ? `${item.size} Cake` : "1lb Cake";
    }

    const packSize = PACK_SIZES[item.type] || 1;
    const totalUnits = item.quantity * packSize;
    const itemLabel =
      item.type === "cookie"
        ? "Cookies"
        : item.type === "muffin"
          ? "Muffins"
          : "Brownies";

    return `${item.quantity} ${
      item.quantity === 1 ? "Pack" : "Packs"
    } (${totalUnits} ${itemLabel})`;
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          className="relative cursor-pointer p-5 transition-transform hover:scale-105 hover:bg-transparent hover:text-[#7C5B5E]"
        >
          <ShoppingCart className="size-6" />
          {items.length > 0 && (
            <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF8370] text-[10px] font-bold text-white">
              {totalCartBadgeCount}
            </span>
          )}
        </Button>
      </SheetTrigger>

      <SheetContent className="flex w-[100vw] flex-col overflow-hidden border-l-[3px] border-[#7C5B5E] bg-[#FDFDFD] p-0 sm:max-w-[550px] [&>button]:hidden">
        <SheetClose className="absolute right-4 top-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-[#7C5B5E] bg-[#F8F3EE] text-[#7C5B5E] transition-colors hover:bg-[#DBE4EA]">
          <span className="font-bold">✕</span>
        </SheetClose>

        <div className="flex h-full flex-col">
          <SheetHeader className="shrink-0 px-6 pb-4 pt-8">
            <SheetTitle className="text-2xl font-bold text-[#7C5B5E] md:text-3xl">
              Cart
            </SheetTitle>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto overflow-x-hidden">
            {items.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center">
                <p className="font-semibold text-[#7C5B5E]/60">
                  Your cart is empty.
                </p>
              </div>
            ) : (
              // Removed gap-6 here, letting the item paddings handle the math perfectly
              <div className="flex flex-col px-6 pb-6">
                {items.map((item) => (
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

                    {/* Changed to flex-col to handle top/bottom rows */}
                    <div className="flex flex-1 flex-col overflow-hidden py-0.5">
                      {/* Top Row: Title & Label */}
                      <div>
                        <h4 className="font-display text-base sm:text-lg font-bold leading-tight text-[#7C5B5E] truncate">
                          {item.name}
                        </h4>
                        <div className="mt-1 inline-block whitespace-nowrap rounded-full bg-[#F2E4E3] px-2.5 py-1 text-[10px] sm:text-[11px] font-bold text-[#7C5B5E]">
                          {getItemDetails(item)}
                        </div>
                      </div>

                      {/* Bottom Row: Controls on left, Price on right */}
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

          {items.length > 0 && (
            // The wrapper itself doesn't have border or padding left/right
            <div className="shrink-0 bg-[#FDFDFD] pb-6">
              {/* mx-6 creates the identical left/right spacing to match the list padding above it */}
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
