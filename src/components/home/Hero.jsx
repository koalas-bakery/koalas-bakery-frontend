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
      colors: ["#F0808B", "#FFB6C1", "#E8A598", "#FF8DA1"], // Soft pink palette matching your UI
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
    <section className="relative flex min-h-[calc(100svh-5rem)] w-full items-center overflow-hidden bg-[#FCF8F5]">
      {/* --- Mobile Background (100% Width) --- */}
      <div className="absolute inset-x-0 top-0 z-0 md:hidden">
        <Image
          src="/clipped-hero-img.png"
          alt="Fresh cookies"
          width={800}
          height={800}
          priority
          className="h-auto w-full"
        />
      </div>

      {/* --- Desktop Full-Height Image --- */}
      <div className="absolute inset-0 z-0 hidden md:block">
        <Image
          src="/clipped-rotated-hero-img.png"
          alt="Fresh cookies"
          fill
          priority
          className="object-contain object-right"
        />
      </div>

      {/* --- Text & CTA Content Inside Glass Box --- */}
      <div className="relative z-20 mx-auto w-full max-w-7xl px-6 md:px-12 lg:px-20">
        <div className="mt-48 max-w-xl p-0 max-[1160px]:rounded-3xl max-[1160px]:border max-[1160px]:border-white/60 max-[1160px]:bg-[#FCF8F5]/85 max-[1160px]:p-8 max-[1160px]:backdrop-blur-md max-[1160px]:shadow-lg md:mt-0 md:p-10">
          {/* Subheading / Tagline */}
          <p className="text-xs  font-bold tracking-wider text-[#E87A7A] uppercase md:text-sm">
            HOMEMADE GOODNESS
          </p>

          {/* Main Title */}
          <h1 className="mt-2 text-2xl font-display font-bold leading-tight text-[#3A2418] sm:text-3xl md:text-4xl lg:text-5xl">
            Baked with love,
            <br />
            just for you.
          </h1>

          {/* Body Text */}
          <p className="mt-4 text-sm leading-relaxed text-[#5C4638] md:text-base font-semibold">
            Delicious homemade cookies, brownies, muffins and more - made with
            the finest ingredients and a whole lot of love.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {/* Primary CTA */}
            <Button
              size="lg"
              onClick={handleConfetti}
              className="relative z-30 cursor-pointer rounded-full bg-[#F0808B] px-6 py-2.5 text-xs text-white transition-all duration-200 hover:scale-105 hover:bg-[#d96a75] active:scale-95 sm:px-8 sm:py-3 sm:text-base font-bold"
            >
              Order Now
            </Button>

            {/* Secondary CTA */}
            {/* Secondary CTA */}
            <Button
              size="lg"
              variant="outline"
              onClick={handleConfetti}
              className="relative z-30 cursor-pointer rounded-full border-2 border-[#6B5548] bg-transparent px-6 py-2.5 text-xs font-bold text-[#4A3930] transition-all duration-200 hover:scale-105 hover:bg-[#4A3930] hover:text-white active:scale-95 sm:px-8 sm:py-3 sm:text-base"
            >
              View Menu
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
