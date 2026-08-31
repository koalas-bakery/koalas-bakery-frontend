import Image from "next/image";

function FeatureCard({ title, description, icon, isLargeIcon }) {
  return (
    <div className="group relative flex w-full flex-row items-center justify-start rounded-2xl border border-[#7C5B5E]/15 p-3 sm:p-4 text-left font-fredoka transition-all duration-200 hover:-translate-y-0.5 cursor-default">
      {/* Icon Container (Scales up cleanly on md+) */}
      {icon && (
        <div className="mr-3 sm:mr-4 flex h-11 w-11 sm:h-12 sm:w-12 md:h-14 md:w-14 shrink-0 items-center justify-center rounded-xl border border-[#7C5B5E]/10 p-2 sm:p-2.5">
          <Image
            src={icon}
            alt={title}
            width={40}
            height={40}
            className={`h-auto w-6 sm:w-7 md:w-8 object-contain transition-all ${
              isLargeIcon ? "scale-110" : ""
            }`}
          />
        </div>
      )}

      {/* Text Container (Dynamic responsive typography) */}
      <div className="flex flex-col">
        <h3 className="text-sm sm:text-base font-semibold text-[#7C5B5E]">
          {title}
        </h3>

        <p className="mt-0.5 text-xs xl:text-sm font-medium leading-snug text-[#7C5B5E]/75">
          {description}
        </p>
      </div>
    </div>
  );
}

export default function Features() {
  return (
    <section
      className="relative z-10 px-4 py-16 sm:px-6 bg-[#F2AFC3]"
      id="features"
    >
      {/* Centered Receipt Paper Slip (Creamish-Whitish, Max 656px Width, Drop Shadow) */}
      <div className="relative mx-auto max-w-[656px] bg-[#FDFDFD] px-6 py-8 sm:px-10 sm:py-10 shadow-2xl">
        {/* Top Dashed Line (5px inside top edge - doubled dash length) */}
        <div className="absolute top-[5px] left-0 w-full h-[1px] pointer-events-none z-10 overflow-hidden">
          <svg className="w-full h-full">
            <line
              x1="0"
              y1="0.5"
              x2="100%"
              y2="0.5"
              stroke="#7C5B5E"
              strokeOpacity="0.3"
              strokeWidth="1"
              strokeDasharray="8 4"
            />
          </svg>
        </div>
        {/* Top Scalloped Perforated Edge */}
        <div className="absolute left-0 top-[1px] w-full h-3 -translate-y-full pointer-events-none overflow-hidden">
          <svg className="w-full h-full">
            <defs>
              <pattern
                id="scallop-cutout-top"
                x="0"
                y="0"
                width="16"
                height="12"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 0,0 L 3,0 A 5,5 0 0,0 13,0 L 16,0 L 16,12 L 0,12 Z"
                  fill="#FDFDFD"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#scallop-cutout-top)" />
          </svg>
        </div>

        {/* Receipt Header (Monospace Receipt Metadata) */}
        <div className="flex flex-col items-center text-center font-mono text-[#7C5B5E]">
          <span className="text-xs font-bold tracking-widest uppercase opacity-60">
            *** KOALA&apos;S BAKERY ***
          </span>
          <h2 className="mt-1 text-2xl font-mono opacity-75 font-bold sm:text-3xl text-[#7C5B5E]">
            OUR PROMISE & FEATURES
          </h2>
          <div className="mt-2 flex w-full max-w-xs justify-between text-[11px] font-semibold opacity-70">
            <span>ORDER: KB-0828-A7F2</span>
            <span>FRESH DAILY</span>
          </div>

          {/* Receipt Dashed Line */}
          <div className="my-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />
        </div>

        {/* Feature Cards Grid (2x2 Layout to match image, max 656px compatible) */}
        <div className="my-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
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

        {/* Receipt Footer */}
        <div className="mt-6 flex flex-col items-center text-center font-mono text-[#7C5B5E]">
          <div className="mb-4 w-full border-b-2 border-dashed border-[#7C5B5E]/30" />

          <div className="flex w-full max-w-sm justify-between text-xs font-bold tracking-wider">
            <span>TOTAL QUALITY:</span>
            <span>100% GUARANTEED</span>
          </div>

          <p className="mt-4 text-[11px] tracking-widest uppercase opacity-60">
            *** THANK YOU FOR BAKING WITH US ***
          </p>

          {/* Simulated Barcode */}
          <div className="mt-3 flex h-8 w-48 items-center justify-between opacity-40">
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1.5 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-2 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1.5 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-2 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-1.5 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-2 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1.5 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
            <span className="h-full w-1 bg-[#7C5B5E]" />
            <span className="h-full w-0.5 bg-[#7C5B5E]" />
          </div>
        </div>

        {/* Bottom Scalloped Perforated Edge */}
        <div className="absolute left-0 bottom-[1px] w-full h-3 translate-y-full pointer-events-none overflow-hidden">
          <svg className="w-full h-full">
            <defs>
              <pattern
                id="scallop-cutout-bottom"
                x="0"
                y="0"
                width="16"
                height="12"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 0,0 L 16,0 L 16,12 L 13,12 A 5,5 0 0,0 3,12 L 0,12 Z"
                  fill="#FDFDFD"
                />
              </pattern>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="url(#scallop-cutout-bottom)"
            />
          </svg>
        </div>
        {/* Bottom Dashed Line (5px inside bottom edge - doubled dash length) */}
        <div className="absolute bottom-[5px] left-0 w-full h-[1px] pointer-events-none z-10 overflow-hidden">
          <svg className="w-full h-full">
            <line
              x1="0"
              y1="0.5"
              x2="100%"
              y2="0.5"
              stroke="#7C5B5E"
              strokeOpacity="0.3"
              strokeWidth="1"
              strokeDasharray="8 4"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
