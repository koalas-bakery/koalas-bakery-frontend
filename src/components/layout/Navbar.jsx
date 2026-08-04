"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X, ShoppingCart } from "lucide-react";
import { Button } from "../ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50  bg-white/80 backdrop-blur font-semibold text-[#7C5B5E]">
      <div className="container mx-auto flex h-20 items-center justify-between px-4">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 font-display"
          onClick={() => setOpen(false)}
        >
          <img src="/logo.svg" alt="Koala's Bakery" className="h-12 w-auto" />
          <span className="text-xl font-bold">Koala's Bakery</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-8 md:flex">
          <Link className="transition-all hover:-translate-y-[2px]" href="/">
            Home
          </Link>
          <Link
            className="transition-all hover:-translate-y-[2px]"
            href="/shop"
          >
            Shop
          </Link>
          <Link
            className="transition-all hover:-translate-y-[2px]"
            href="/about"
          >
            About
          </Link>
          <Link
            className="transition-all hover:-translate-y-[2px]"
            href="/contact"
          >
            Contact
          </Link>

          <Sheet>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  className="p-5 hover:bg-transparent cursor-pointer hover:scale-109 hover:text-[#7C5B5E]"
                >
                  <ShoppingCart className="size-6" />
                </Button>
              }
            />
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Edit profile</SheetTitle>
                <SheetDescription>
                  Make changes to your profile here. Click save when you&apos;re
                  done.
                </SheetDescription>
              </SheetHeader>
              <div className="grid flex-1 auto-rows-min gap-6 px-4">
                <div className="grid gap-3"></div>
                <div className="grid gap-3"></div>
              </div>
              <SheetFooter>
                <Button type="submit">Save changes</Button>
                <SheetClose render={<Button variant="outline">Close</Button>} />
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </nav>

        {/* Mobile Menu Button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </Button>
      </div>

      {/* Mobile Dropdown */}
      <div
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

          <Sheet>
            <SheetTrigger
              render={
                <Button className="mt-2 w-full">
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  Cart
                </Button>
              }
            />
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Edit profile</SheetTitle>
                <SheetDescription>
                  Make changes to your profile here. Click save when you&apos;re
                  done.
                </SheetDescription>
              </SheetHeader>
              <div className="grid flex-1 auto-rows-min gap-6 px-4">
                <div className="grid gap-3"></div>
                <div className="grid gap-3"></div>
              </div>
              <SheetFooter>
                <Button type="submit">Save changes</Button>
                <SheetClose render={<Button variant="outline">Close</Button>} />
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}
