"use client";

import Image from "next/image";

function FeatureCard({ title, description, icon, isLargeIcon }) {
  return (
    <div className="group relative flex w-full max-w-sm flex-col items-center justify-center rounded-3xl border-3 border-[#7C5B5E] bg-[#FDFDFD] px-6 py-8 text-center shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md cursor-default">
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
    <section className="relative flex min-h-screen items-center justify-center bg-[#F8F3EE] px-6 py-20">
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
