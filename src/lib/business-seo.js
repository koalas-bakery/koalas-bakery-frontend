import { absoluteUrl } from "@/lib/site-config";

export function getBakeryJsonLd() {
  const url = absoluteUrl("/");

  return {
    "@context": "https://schema.org",

    "@type": "Bakery",

    "@id": `${url}#bakery`,

    name: "Koala's Bakery",

    alternateName: ["Koalas Bakery", "Koala Bakez"],

    url,

    description:
      "Koala's Bakery is a home-based bakery in Gilgit, Pakistan, offering cookies, brownies, muffins and cakes.",

    address: {
      "@type": "PostalAddress",
      addressLocality: "Gilgit",
      addressRegion: "Gilgit-Baltistan",
      addressCountry: "PK",
    },

    areaServed: {
      "@type": "Place",
      name: "Gilgit, Pakistan",
    },

    knowsAbout: ["Cookies", "Brownies", "Muffins", "Cakes"],
  };
}
