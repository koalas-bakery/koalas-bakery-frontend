"use client";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import confetti from "canvas-confetti";

export default function Hero() {
  const handleConfetti = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    const defaults = {
      spread: 360,
      ticks: 35,
      gravity: 0,
      decay: 0.9,
      startVelocity: 8,
      origin: { x, y },
      colors: ["#F0808B", "#FFB6C1", "#E8A598", "#FF8DA1"],
      zIndex: 10,
      disableForReducedMotion: true,
    };

    confetti({
      ...defaults,
      particleCount: 5,
      scalar: 1.4,
      shapes: ["star"],
    });
  };

  return (
    <section className="relative flex h-full w-full items-center overflow-hidden bg-[#FDFDFD]">
      {/* --- Mobile Background (Full Height & Width Cover) --- */}
      <div className="absolute inset-0 z-0 md:hidden">
        <Image
          src="/hero-clipped-mobile.avif" // clipped-hero-img.png
          alt="Fresh cookies"
          fill
          priority
          className="object-cover object-top"
        />
      </div>

      {/* --- Desktop Full-Height Image --- */}
      <div className="absolute inset-0 z-0 hidden md:block">
        <Image
          src="/original-hero-clipped-desktop.avif" // clipped-rotated-hero-img.png
          alt="Fresh cookies"
          fill
          priority
          className="object-contain object-right"
        />
      </div>

      {/* --- Text & CTA Content Inside Glass Box --- */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20">
        <div className="mt-48 max-w-xl p-0 max-[1160px]:rounded-3xl max-[1160px]:border max-[1160px]:border-white/60 max-[1160px]:bg-[#FCF8F5]/85 max-[1160px]:p-8 max-[1160px]:backdrop-blur-md max-[1160px]:shadow-lg md:mt-0 md:p-10">
          <p className="text-xs font-bold uppercase tracking-wider text-[#FF7E6B] md:text-sm">
            HOMEMADE GOODNESS
          </p>

          <h1 className="font-display text-2xl font-bold leading-tight text-[#7C5B5E] sm:text-3xl md:text-4xl lg:text-5xl">
            Baked with love,
            <br />
            just for you.
          </h1>

          <p className="mt-4 text-sm font-semibold leading-relaxed text-[#7C5B5E] md:text-base">
            Delicious homemade cookies, brownies, muffins and more - made with
            the finest ingredients and a whole lot of love.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              size="lg"
              // onClick={handleConfetti}
              className="relative z-30 cursor-pointer rounded-full bg-[#FF7E6B] px-6 py-2.5 text-xs font-bold text-white transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#FF7E6B] sm:px-8 sm:py-3 sm:text-base"
            >
              Order Now
            </Button>

            <Button
              size="lg"
              // onClick={handleConfetti}
              className="relative z-30 cursor-pointer rounded-full bg-[#F2E4E3] px-6 py-2.5 text-xs font-bold text-[#7C5B5E] transition-all duration-200 hover:-translate-y-[2px] hover:bg-[#F2E4E3] sm:px-8 sm:py-3 sm:text-base"
            >
              View Menu
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
