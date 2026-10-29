import Hero from "@/components/home/Hero";
import Features from "@/components/home/Features";
import Menu from "@/components/home/Menu";
import Footer from "@/components/home/Footer";
import { HOME_TITLE, HOME_DESCRIPTION, absoluteUrl } from "@/lib/site-config";
import { getBakeryJsonLd } from "@/lib/business-seo";

export const metadata = {
  title: {
    absolute: HOME_TITLE,
  },

  description: HOME_DESCRIPTION,

  alternates: {
    canonical: absoluteUrl("/"),
  },

  openGraph: {
    type: "website",
    url: absoluteUrl("/"),
    siteName: "Koala's Bakery",
    locale: "en_PK",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },

  twitter: {
    card: "summary",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
  },
};

export default function Home() {
  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getBakeryJsonLd()).replace(/</g, "\\u003c"),
        }}
      />

      <div className="px-4a flex flex-col gap-6a bg-[#fff5e8]">
        <Hero />
        <Menu />
        <Features />

        <div className="w-full flex flex-col items-center justify-center my-20">
          <div className="relative grid place-items-center text-[#3E2723] font-fredoka font-medium">
            <div className="col-start-1 row-start-1 z-10 flex flex-col items-center justify-center gap-6 text-center">
              <div className="space-y-3 text-sm md:text-lg text-whitea">
                <p>Mon – Sat: 8:00 AM – 8:00 PM</p>
                <p>Sun: 9:00 AM – 6:00 PM</p>
              </div>

              <p className="mx-auto gap-2.5 rounded-lg bg-[#E5A044]/20 text-[#3E2723] font-medium px-3 py-1.5 text-sm sm:text-base w-fit">
                🍪 Warm batches drop at 8 AM & 2 PM
              </p>
            </div>
          </div>
        </div>

        <Footer />
      </div>
    </main>
  );
}

export const dynamic = "force-static";
export const revalidate = false;
