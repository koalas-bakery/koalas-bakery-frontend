import { ArrowDown, Sparkles } from "lucide-react";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative flex min-h-[calc(100svh-5rem)] w-full flex-col-reverse lg:flex-row bg-[#FFF7E9]">
      {/* --- Text Section (Bottom Overlap on Mobile, Left 45% on Desktop) --- */}
      <div className="relative z-10 -mt-10 flex w-full flex-col justify-center bg-[#FFF7E9] px-6 py-10 sm:px-12 lg:mt-0 lg:w-[45%] lg:px-0 lg:py-0">
        <div className="mx-auto w-full max-w-lg lg:pl-7">
          <p className="font-fredoka text-sm lg:text-base tracking-[0.7px] font-semibold text-[#5D2B1C]">
            SMALL BATCH GOODNESS
          </p>

          <h1 className="mt-5 font-dynapuff font-bold text-4xl sm:text-5xl lg:text-6xl xl:text-7xl tracking-[-1px] leading-[1.03em] text-[#5D2B1C]">
            Freshly Baked, Made with Love.
          </h1>

          <p className="mt-7 text-base lg:text-xl font-fredoka font-medium leading-[1.45em] text-[#7D5142]/90">
            Soft, chunky, chocolatey treats made to make your afternoon a little
            happier.
          </p>

          <div className="mt-7">
            <a
              href="#menu"
              className="group inline-flex items-center gap-2 font-fredoka font-bold rounded-3xl bg-[#FFCB59] px-8 py-4 text-lg text-[#552C1E] transition-all duration-300 cursor-pointer"
            >
              Explore our menu
              <ArrowDown className="size-5 stroke-3 transition-transform duration-300 group-hover:translate-y-0.5" />
            </a>
          </div>

          <div className="flex items-center gap-2 mt-6">
            <Sparkles className="size-5 text-[#E2944B]" />
            <p className="text-[#A45B3D] font-fredoka font-medium text-base">
              Warm from our ovens, every day.
            </p>
          </div>
        </div>
      </div>

      {/* --- Image Section (Top on Mobile, Right 55% on Desktop) --- */}
      <div className="relative h-[42vh] min-h-[300px] w-full lg:h-auto lg:min-h-full lg:w-[55%]">
        <Image
          src="/chatgtt-peach.png"
          alt="Freshly baked artisan cookies"
          fill
          priority
          className="object-cover object-right"
        />
      </div>
    </section>
  );
}
