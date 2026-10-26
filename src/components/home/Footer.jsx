import ContactButtons from "./footer/ContactButtons";

export default function Footer() {
  return (
    <footer className="relative bg-[#F4BDA1] text-[#3E2723] font-fredoka py-8 px-6 md:px-12">
      <div className="mx-auto max-w-xl mt-5 sm:mt-16">
        <div className="flex flex-col items-center justify-center text-center">
          <p className="inline-flex items-center rounded-full bg-white px-4 py-1.5 text-xs lg:text-sm tracking-[0.8px] font-bold">
            THE FINAL BITE
          </p>
          <h2 className="mt-5 font-dynapuff font-bold text-4xl sm:text-5xl lg:text-6xl tracking-[-1px] leading-[1.05em]">
            Life is better with a little crumble.
          </h2>
          <p className="mt-6 text-base lg:text-xl font-medium leading-[1.45em] text-[#3E2723]/80">
            A cookie kind of day. A brownie kind of mood. There is always room
            for a little sweetness.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl pt-6 mt-6 border-t-2 border-dashed border-[#3E2723]/30 flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-5 sm:gap-0 text-[#3E2723]/80 text-xs sm:text-sm leading-relaxed font-semibold">
        <ContactButtons />
        <p>© 2026 Koala&apos;s Bakery. All rights reserved.</p>
      </div>
    </footer>
  );
}
