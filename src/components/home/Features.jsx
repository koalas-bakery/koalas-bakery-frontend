"use client";

import Image from "next/image";

function FeatureCard({ title, description, icon, isLargeIcon }) {
  return (
    // border-3 border-[#7C5B5E]
    <div className="group relative flex w-full max-w-sm flex-col items-center justify-center rounded-3xl bg-[#FDFDFD] px-6 py-8 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 cursor-default">
      {/* Icon Container Inside Card */}
      {icon && (
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#DBE4EA]/40 p-2.5 transition-transform duration-200 group-hover:scale-110">
          <Image
            src={icon}
            alt=""
            width={isLargeIcon ? 56 : 48}
            height={isLargeIcon ? 56 : 48}
            className={isLargeIcon ? "scale-110" : ""}
          />
        </div>
      )}

      {/* Card Content */}
      <h3 className="font-display text-lg font-bold text-[#7C5B5E] md:text-xl">
        {title}
      </h3>
      <p className="mt-2 text-xs font-semibold leading-relaxed text-[#7C5B5E]/80 md:text-sm">
        {description}
      </p>
    </div>
  );
}

export default function Features() {
  return (
    <section className="relative z-10 mt-12 flex min-h-screen items-center justify-center bg-[#F8F3EE] px-6 py-20 sm:mt-16 md:mt-20 lg:mt-24">
      {/* Responsive Sine Wave Edge */}
      <div className="absolute left-0 top-0 w-full -translate-y-full overflow-hidden leading-none pointer-events-none">
        {/* 5 Waves (Mobile) */}
        <svg
          viewBox="0 0 500 100"
          preserveAspectRatio="none"
          className="block h-12 w-full sm:hidden"
        >
          <path
            d="M 0 100 L 0 50 Q 25 0 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50 T 450 50 T 500 50 L 500 100 Z"
            fill="#F8F3EE"
          />
        </svg>

        {/* 6 Waves (Small Screens) */}
        <svg
          viewBox="0 0 600 100"
          preserveAspectRatio="none"
          className="hidden h-16 w-full sm:block md:hidden"
        >
          <path
            d="M 0 100 L 0 50 Q 25 0 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50 T 450 50 T 500 50 T 550 50 T 600 50 L 600 100 Z"
            fill="#F8F3EE"
          />
        </svg>

        {/* 7 Waves (Medium Screens) */}
        <svg
          viewBox="0 0 700 100"
          preserveAspectRatio="none"
          className="hidden h-20 w-full md:block lg:hidden"
        >
          <path
            d="M 0 100 L 0 50 Q 25 0 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50 T 450 50 T 500 50 T 550 50 T 600 50 T 650 50 T 700 50 L 700 100 Z"
            fill="#F8F3EE"
          />
        </svg>

        {/* 8 Waves (Large Screens) */}
        <svg
          viewBox="0 0 800 100"
          preserveAspectRatio="none"
          className="hidden h-24 w-full lg:block"
        >
          <path
            d="M 0 100 L 0 50 Q 25 0 50 50 T 100 50 T 150 50 T 200 50 T 250 50 T 300 50 T 350 50 T 400 50 T 450 50 T 500 50 T 550 50 T 600 50 T 650 50 T 700 50 T 750 50 T 800 50 L 800 100 Z"
            fill="#F8F3EE"
          />
        </svg>
      </div>

      {/* 2x2 Clean Grid Layout */}
      <div className="grid w-full max-w-3xl grid-cols-1 justify-items-center gap-6 sm:grid-cols-2">
        <FeatureCard
          title="Same Day Delivery"
          description="Warm, fresh treats delivered right to your door in hours."
          icon="/truck.svg"
          isLargeIcon
        />

        <FeatureCard
          title="Freshly Baked"
          description="Baked in small batches every morning with zero preservatives."
          icon="/cookie.svg"
        />

        <FeatureCard
          title="Quality Ingredients"
          description="Made with real butter, organic flour, and premium cocoa."
          icon="/wheat.svg"
        />

        <FeatureCard
          title="Customer Happiness"
          description="Loved by thousands with a 100% satisfaction guarantee."
          icon="/happy.svg"
        />
      </div>
    </section>
  );
}
