import Link from "next/link";
import Cart from "./home/Cart";
import { ReceiptText } from "lucide-react";

export default function Navbar() {
  return (
    <header className="fixed top-4 left-0 right-0 z-50 mx-auto w-[92%] max-w-6xl">
      <div className="flex items-center justify-between rounded-full bg-[#fff] px-4 py-2 sm:px-6 shadow-[0_8px_25px_rgba(58,34,24,0.04)]">
        {/* Brand Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 transition-transform hover:scale-[1.02]"
        >
          <img
            src="/svgs/logo.svg"
            alt="Koala's Bakery"
            className="h-10 sm:h-12 w-auto"
          />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/track"
            className="inline-flex items-center justify-center p-3 text-[#3A2218] rounded-full hover:bg-[#DCEBF3] hover:-rotate-4 hover:shadow-[0_0_20px_rgba(150,215,250,0.25)] cursor-pointer transition-all duration-300"
          >
            <ReceiptText className="size-5" strokeWidth={2} />
          </Link>

          <Cart />
        </div>
      </div>
    </header>
  );
}
