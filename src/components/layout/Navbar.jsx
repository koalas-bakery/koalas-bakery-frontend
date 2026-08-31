"use client";

import Link from "next/link";
import Cart from "../home/Cart";
import { ReceiptText } from "lucide-react";

export default function Navbar() {
  return (
    <header className="sticky bg-white top-0 z-50">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3 font-display">
          <img
            src="/svgs/logo.svg"
            alt="Koala's Bakery"
            className="h-14 w-auto"
          />
        </Link>

        <div className="flex items-center">
          <div className="relative group flex items-center justify-center mr-5">
            <Link
              href={"/track"}
              className="inline-flex items-center justify-center border border-[#7C5B5E]/10 hover:bg-slate-500/5 transition-colors p-2 rounded-lg cursor-default"
            >
              <ReceiptText className="size-5" strokeWidth={1.5} />
            </Link>

            <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 whitespace-nowrap rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-sm opacity-0 pointer-events-none transition-opacity duration-200 delay-0 group-hover:opacity-100 group-hover:delay-[400ms]">
              Track Order
            </div>
          </div>

          <Cart />
        </div>
      </div>
    </header>
  );
}
