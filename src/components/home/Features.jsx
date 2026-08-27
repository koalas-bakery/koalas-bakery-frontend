"use client";

import Image from "next/image";

function FeatureCard({ title, description, icon, isLargeIcon }) {
  return (
    <div className="group relative flex w-full flex-row items-center justify-start rounded-2xl border border-[#7C5B5E]/15 bg-[#FDFDFD] p-3.5 xl:p-4 2xl:p-5 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-default shadow-sm">
      {/* Icon Container (Scales: 44px -> 48px -> 56px) */}

      {icon && (
        <div className="mr-3.5 xl:mr-4 2xl:mr-5 flex h-11 w-11 xl:h-12 xl:w-12 2xl:h-14 2xl:w-14 shrink-0 items-center justify-center rounded-xl border border-[#7C5B5E]/15 bg-[#F8F3EE] p-2 xl:p-2.5 2xl:p-3 transition-transform duration-200 group-hover:scale-105">
          <Image
            src={icon}
            alt={title}
            width={40}
            height={40}
            className={`h-auto w-[26px] xl:w-[30px] 2xl:w-[34px] object-contain transition-all ${
              isLargeIcon ? "scale-110" : ""
            }`}
          />
        </div>
      )}

      {/* Text Container */}

      <div className="flex flex-col">
        <h3 className="font-display text-base xl:text-lg 2xl:text-xl font-bold text-[#7C5B5E]">
          {title}
        </h3>

        <p className="mt-0.5 text-xs xl:text-sm 2xl:text-base font-semibold leading-snug text-[#7C5B5E]/80">
          {description}
        </p>
      </div>
    </div>
  );
}
export default function Features() {
  return (
    <section className="relative z-10 flex flex-col items-center justify-center bg-[#F8F3EE] px-6 py-10 sm:py-12">
      {/* Top Sine Wave Edge (Shorter Height + Higher Wave Frequency) */}
      <div className="absolute left-0 top-[1px] w-full -translate-y-full overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="block h-6 w-full sm:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 L 1000 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-8 w-full sm:block md:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 L 1200 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1400 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-10 w-full md:block lg:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 T 1225 70 T 1250 70 T 1275 70 T 1300 70 T 1325 70 T 1350 70 T 1375 70 T 1400 70 L 1400 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1600 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-12 w-full lg:block"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 T 1225 70 T 1250 70 T 1275 70 T 1300 70 T 1325 70 T 1350 70 T 1375 70 T 1400 70 T 1425 70 T 1450 70 T 1475 70 T 1500 70 T 1525 70 T 1550 70 T 1575 70 T 1600 70 L 1600 100 Z"
            fill="#F8F3EE"
          />
        </svg>
      </div>

      {/* Bottom Upside-Down Sine Wave Edge */}
      <div className="absolute left-0 bottom-[1px] w-full translate-y-full rotate-180 overflow-hidden leading-none pointer-events-none">
        <svg
          viewBox="0 0 1000 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="block h-6 w-full sm:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 L 1000 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1200 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-8 w-full sm:block md:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 L 1200 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1400 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-10 w-full md:block lg:hidden"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 T 1225 70 T 1250 70 T 1275 70 T 1300 70 T 1325 70 T 1350 70 T 1375 70 T 1400 70 L 1400 100 Z"
            fill="#F8F3EE"
          />
        </svg>
        <svg
          viewBox="0 0 1600 100"
          preserveAspectRatio="none"
          shapeRendering="geometricPrecision"
          className="hidden h-12 w-full lg:block"
        >
          <path
            d="M 0 100 L 0 70 Q 12.5 40 25 70 T 50 70 T 75 70 T 100 70 T 125 70 T 150 70 T 175 70 T 200 70 T 225 70 T 250 70 T 275 70 T 300 70 T 325 70 T 350 70 T 375 70 T 400 70 T 425 70 T 450 70 T 475 70 T 500 70 T 525 70 T 550 70 T 575 70 T 600 70 T 625 70 T 650 70 T 675 70 T 700 70 T 725 70 T 750 70 T 775 70 T 800 70 T 825 70 T 850 70 T 875 70 T 900 70 T 925 70 T 950 70 T 975 70 T 1000 70 T 1025 70 T 1050 70 T 1075 70 T 1100 70 T 1125 70 T 1150 70 T 1175 70 T 1200 70 T 1225 70 T 1250 70 T 1275 70 T 1300 70 T 1325 70 T 1350 70 T 1375 70 T 1400 70 T 1425 70 T 1450 70 T 1475 70 T 1500 70 T 1525 70 T 1550 70 T 1575 70 T 1600 70 L 1600 100 Z"
            fill="#F8F3EE"
          />
        </svg>
      </div>

      {/* 4-in-a-row Desktop Layout */}
      <div className="grid w-full max-w-6xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5 2xl:gap-6">
        <FeatureCard
          title="Same Day Delivery"
          description="Warm, fresh treats delivered right to your door in hours."
          icon="/svgs/truck.svg"
          isLargeIcon
        />

        <FeatureCard
          title="Freshly Baked"
          description="Baked in small batches every morning with zero preservatives."
          icon="/svgs/cookie.svg"
        />

        <FeatureCard
          title="Quality Ingredients"
          description="Made with real butter, organic flour, and premium cocoa."
          icon="/svgs/wheat.svg"
        />

        <FeatureCard
          title="Customer Happiness"
          description="Loved by thousands with a 100% satisfaction guarantee."
          icon="/svgs/happy.svg"
        />
      </div>
    </section>
  );
}
