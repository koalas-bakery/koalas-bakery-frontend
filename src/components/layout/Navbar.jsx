"use client";

import Link from "next/link";
import Cart from "../home/Cart";

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur font-semibold text-[#7C5B5E]">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 font-display">
          <img
            src="/svgs/logo.svg"
            alt="Koala's Bakery"
            className="h-12 w-auto"
          />
          <span className="text-xl font-bold">Koala's Bakery</span>
        </Link>

        <Cart />
      </div>
    </header>
  );
}
