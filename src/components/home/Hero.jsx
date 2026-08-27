import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-5rem)] w-full flex-col lg:flex-row bg-[#FDFDFD]">
      {/* --- Mobile & Tablet Layout (< 1024px) --- */}
      {/* Image acts as a full background with a soft darkening overlay */}
      <div className="absolute inset-0 z-0 lg:hidden">
        <Image
          src="/hero-mobile.avif"
          alt="Freshly baked artisan cookies"
          fill
          priority
          className="object-cover object-center"
        />
        {/* Soft overlay to guarantee text legibility on messy image backgrounds */}
        <div className="absolute inset-0 bg-[#7C5B5E]/10" />
      </div>

      {/* --- Text Content (Left on Desktop, Centered on Mobile) --- */}
      <div className="relative z-10 flex w-full flex-1 items-center justify-center p-6 sm:p-12 lg:w-[45%] lg:justify-start lg:px-16 xl:px-24">
        {/* Glass card on mobile -> Transparent flat text on desktop */}
        <div className="w-full max-w-lg rounded-3xl border border-[#DACDCC]/60 bg-[#FDFDFD]/90 p-8 shadow-xl backdrop-blur-md lg:border-none lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">
          <p className="text-sm font-extrabold uppercase tracking-widest text-[#7C5B5E]">
            Homemade Goodness
          </p>

          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.15] text-[#7C5B5E] sm:text-5xl lg:text-6xl">
            Baked with love, <br />
            just for you.
          </h1>

          <p className="mt-5 text-base font-medium leading-relaxed text-[#7C5B5E]/90 sm:text-lg">
            Delicious homemade cookies, brownies, muffins and more — made with
            the finest ingredients and a whole lot of love.
          </p>

          <div className="mt-8">
            <button className="group relative overflow-hidden rounded-full bg-[#7C5B5E] px-8 py-4 text-sm font-bold tracking-wide text-[#FDFDFD] shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#F2D6D6] hover:text-[#7C5B5E] hover:shadow-xl hover:shadow-[#7C5B5E]/20 sm:text-base">
              Order Now
            </button>
          </div>
        </div>
      </div>

      {/* --- Desktop Image Layout (>= 1024px) --- */}
      {/* Takes up exactly the remaining space and fills it cleanly */}
      <div className="relative hidden w-[55%] lg:block">
        <Image
          src="/hero-desktop.avif"
          alt="Freshly baked artisan cookies"
          fill
          priority
          className="object-cover object-center"
        />
      </div>
    </section>
  );
}
