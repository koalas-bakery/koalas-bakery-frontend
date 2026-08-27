"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu as MenuIcon, X } from "lucide-react";
import { Button } from "../ui/button";
import Cart from "../home/Cart";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur font-semibold text-[#7C5B5E]">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 font-display"
          onClick={() => setOpen(false)}
        >
          <img
            src="/svgs/logo.svg"
            alt="Koala's Bakery"
            className="h-12 w-auto" 
          />
          <span className="text-xl font-bold">Koala's Bakery</span>
        </Link>

        {/* Desktop Navigation */}
        {/* <nav className="hidden items-center gap-8 md:flex">
          <Link className="transition-all hover:-translate-y-0.5" href="/">
            Home
          </Link>
          <Link className="transition-all hover:-translate-y-0.5" href="/shop">
            Shop
          </Link>
          <Link className="transition-all hover:-translate-y-0.5" href="/about">
            About
          </Link>
          <Link
            className="transition-all hover:-translate-y-0.5"
            href="/contact"
          >
            Contact
          </Link> */}

        {/* Independent Cart Component Injected Here */}
        <Cart />
        {/* </nav> */}

        {/* Mobile Menu Button */}
        {/* <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <MenuIcon size={24} />}
        </Button> */}
      </div>

      {/* Mobile Dropdown */}
      {/* <div
        className={`overflow-hidden transition-all md:hidden ${
          open ? "max-h-96 border-t" : "max-h-0"
        }`}
      >
        <nav className="flex flex-col gap-4 bg-white px-6 py-5">
          <Link href="/" onClick={() => setOpen(false)}>
            Home
          </Link>
          <Link href="/shop" onClick={() => setOpen(false)}>
            Shop
          </Link>
          <Link href="/about" onClick={() => setOpen(false)}>
            About
          </Link>
          <Link href="/contact" onClick={() => setOpen(false)}>
            Contact
          </Link>

          <div className="mt-2 w-full flex justify-start">
            <Cart />
          </div>
        </nav>
      </div> */}
    </header>
  );
}
