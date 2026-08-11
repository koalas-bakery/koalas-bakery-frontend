import Hero from "@/components/home/Hero";
import Features from "@/components/home/Features";
import Menu from "@/components/home/Menu";

export default function Home() {
  return (
    <main className="relative bg-[#FCF8F5]">
      {/* Sticky Hero section stays in background */}
      <div className="sticky top-20 z-10 h-[calc(100svh-5rem)] w-full overflow-hidden">
        <Hero />
      </div>

      {/*
        Single continuous sheet (Features + Menu)
        that glides over Hero completely
      */}
      <div className="relative z-20 bg-[#FCF8F5] shadow-2xl">
        <Features />
        <Menu />
      </div>
    </main>
  );
}
