"use client";

import Link from "next/link";
import Cart from "../home/Cart";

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

        <Cart />
      </div>
    </header>
  );
}
