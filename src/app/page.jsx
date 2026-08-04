import Hero from "@/components/home/Hero";
import Features from "@/components/features/Features";

export default function Home() {
  return (
    <main className="relative bg-[#FCF8F5]">
      {/*
        Sticky wrapper matched exactly to the navbar offset.
        No height mismatch means zero gap when scrolling.
      */}
      <div className="sticky top-20 z-10 h-[calc(100svh-5rem)] w-full overflow-hidden">
        <Hero />
      </div>

      {/*
        Features glides directly over Hero with no gap.
      */}
      <div className="relative z-20 shadow-2xl">
        <Features />
      </div>
    </main>
  );
}
