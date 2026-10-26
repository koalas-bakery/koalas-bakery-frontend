import { ArrowDown, Sparkles } from "lucide-react";
import Image from "next/image";

export default function Hero() {
  return (
    <section className="relative isolate min-h-screen w-full overflow-hidden bg-[#C8E5E8]">
      {/* Decorative Image */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* Mobile Background: Only downloads if sm:hidden matches */}
        <Image
          src="/hero-phone.webp"
          alt=""
          aria-hidden="true"
          fill
          sizes="(max-width: 640px) 100vw, 1px"
          quality={85}
          className="object-cover object-center sm:hidden"
        />

        {/* Tablet Background: Only downloads between sm and lg breakpoints */}
        <Image
          src="/hero-tablet.webp"
          alt=""
          aria-hidden="true"
          fill
          sizes="(min-width: 640px) and (max-width: 1024px) 100vw, 1px"
          quality={85}
          className="object-cover object-center hidden sm:block lg:hidden"
        />

        {/* Desktop: Only downloads on screens >= lg */}
        <div className="absolute inset-y-0 right-0 hidden lg:block w-[55%]">
          <Image
            src="/hero-desktop.webp"
            alt=""
            aria-hidden="true"
            fill
            sizes="(min-width: 1024px) 55vw, 1px"
            quality={90}
            className="object-cover object-left"
          />
        </div>
      </div>

      {/* Text Section */}
      <div className="relative z-10 flex min-h-screen w-full flex-col justify-center items-center sm:items-start px-5 py-10 sm:px-16 md:px-16 lg:px-30">
        <div className="w-full xs:w-sm lg:w-md text-left">
          {/* Eyebrow */}
          <div className="inline-flex items-center rounded-full bg-white px-4 py-1.5">
            <p className="font-fredoka text-xs font-bold tracking-[0.8px] text-[#3E2723] lg:text-sm">
              SMALL BATCH GOODNESS
            </p>
          </div>

          {/* Headline */}
          <h1 className="mt-4 font-dynapuff font-bold leading-[1.05] tracking-[-1px] text-[#3E2723] text-5xl sm:text-[52px] md:text-[55px] lg:text-6xl xl:text-7xl">
            Freshly <br className="hidden sm:block" />
            Baked, Made with Love.
          </h1>

          {/* Description */}
          <p className="mt-5 font-fredoka text-base font-medium leading-[1.45] text-[#3E2723]/90 lg:text-xl">
            Soft, chunky, chocolatey treats made to make your afternoon a little
            happier.
          </p>

          {/* CTA */}
          <div className="mt-5 lg:mt-7">
            <a
              href="#menu"
              className="group inline-flex cursor-pointer items-center justify-center gap-2 rounded-2xl md:rounded-3xl bg-[#3E2723] px-6 py-4 sm:px-8 font-fredoka text-sm md:text-base lg:text-lg font-medium sm:font-semibold text-white transition-all duration-300 hover:shadow-[0_0_15px_rgba(62,39,35,0.2)]"
            >
              Explore our menu
              <ArrowDown
                className="size-4 sm:size-5 transition-transform duration-300 group-hover:translate-y-0.5"
                strokeWidth={3}
              />
            </a>
          </div>

          {/* Bottom Note */}
          <div className="mt-6 flex items-center gap-2">
            <Sparkles className="size-5 shrink-0 text-[#3E2723]" />
            <p className="font-fredoka text-sm font-semibold text-[#3E2723] sm:text-base">
              Warm from our ovens, every day.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
