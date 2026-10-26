import Image from "next/image";
import Link from "next/link";
import { getProductSummaries } from "@/helpers/product-cache";

// const bgColors = ["#F8D47C", "#cddc85", "#F8D5DD", "#C8E5E8", "#E3C5D7"];

function getProductSlug(name) {
  return name.trim().toLowerCase().replace(/\s+/g, "-");
}

export default async function Menu() {
  const products = await getProductSummaries();

  return (
    <section
      className="bg-[#FFF5E8] min-h-screen px-4 sm:px-8 lg:px-36 py-16 sm:py-20 lg:py-24 font-fredoka text-bakery-dark overflow-hidden flex flex-col"
      id="menu"
    >
      <div className="text-center mt-6 mb-10 md:mb-20">
        <p className="mb-4 inline-flex items-center rounded-full bg-[#fff] px-4 py-1.5 font-fredoka text-xs lg:text-sm tracking-[0.8px] font-bold text-[#3E2723] w-fit shadow-[0_0_10px_rgba(62,39,35,0.05)]">
          BAKED WITH A BIG HEART
        </p>

        {/* Dynamic Title */}
        <h2 className="font-dynapuff font-bold text-4xl sm:text-5xl lg:text-7xl tracking-[-1px] leading-[1.05em] text-[#3E2723]">
          Pick your treat.
        </h2>

        <p className="mt-5 text-base lg:text-xl font-fredoka font-medium leading-[1.45em] text-[#3E2723]/90">
          A little something soft, chewy, gooey, and made for the moment.
        </p>
      </div>

      <div className="flex flex-col items-center justify-center gap-10 md:gap-20">
        {products.map((item, index) => {
          const isEven = index % 2 === 0;

          return (
            <Link
              key={item.id}
              href={`/${getProductSlug(item.name)}`}
              className="group relative grid grid-cols-1 md:grid-cols-2 items-center w-full max-w-6xl gap-8 md:gap-16 rounded-4xl py-8 px-6 sm:px-8 md:p-12 cursor-pointer"
              style={{
                backgroundColor: item.accent_color,
              }}
            >
              {/* Product image */}
              <div
                className={`w-full max-w-[320px] sm:max-w-[340px] md:max-w-[400px] aspect-square relative z-10 -mt-12 -mb-6 md:-my-20 scale-110 md:scale-115 group-hover:scale-125 transition-transform duration-300 mx-auto ${
                  isEven ? "md:order-1 rotate-5" : "md:order-2 -rotate-5"
                }`}
              >
                <Image
                  src={`${process.env.NEXT_PUBLIC_R2_URL}/${item.image_key}`}
                  alt={item.name}
                  fill
                  sizes="
                    (min-width: 1280px) 500px,
                    (min-width: 1024px) 560px,
                    (min-width: 768px) 500px,
                    (min-width: 640px) 410px,
                    385px
                  "
                  className="object-contain drop-shadow-xl"
                />
              </div>

              {/* Product information */}
              <div
                className={`relative z-10 flex flex-col gap-4 mt-5 md:mt-0 text-center md:text-left items-center md:items-start ${
                  isEven ? "md:order-2" : "md:order-1"
                }`}
              >
                <h2 className="font-dynapuff font-bold text-3xl sm:text-4xl lg:text-5xl tracking-[-1px] leading-[1.05em] text-[#3E2723] transition-all duration-300">
                  {item.name}
                </h2>
                <p className="font-fredoka font-medium text-base text-[#3E2723] transition-all duration-300">
                  {item.description}
                </p>
                <div className="flex gap-6 mt-2 md:mt-4">
                  <span className="flex-1 cursor-pointer rounded-xl bg-[#3E2723] px-6 py-3 text-sm md:text-base font-semibold text-bakery-bg transition-all duration-300 hover:-rotate-1 hover:shadow-[0_0_15px_rgba(62,39,35,0.2)] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:rotate-0 disabled:hover:shadow-none">
                    Order Now
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
