import { SITE_NAME, absoluteUrl } from "@/lib/site-config";

const IMAGE_ORIGIN =
  process.env.NEXT_PUBLIC_R2_URL || "https://assets.koalasbakery.com";

const BAKERY_ID = `${absoluteUrl("/")}#bakery`;

export function getProductSeo(product, slug) {
  const url = absoluteUrl(`/${encodeURIComponent(slug)}`);

  const image = product.image_key
    ? `${IMAGE_ORIGIN.replace(/\/$/, "")}/${product.image_key.replace(/^\/+/, "")}`
    : null;

  const title = `${product.name} in Gilgit`;

  const description = [
    product.description?.trim(),
    `Explore ${product.name} at Koala's Bakery in Gilgit, Pakistan. Order online.`,
  ]
    .filter(Boolean)
    .join(" ")
    .slice(0, 300);

  return {
    url,
    image,
    title,
    description,
  };
}

export function getProductJsonLd(product, slug) {
  const { url, image, description } = getProductSeo(product, slug);

  const variants = (product.product_variants ?? []).filter(
    (variant) =>
      variant.is_active !== false &&
      Number.isFinite(Number(variant.price)) &&
      Number(variant.price) >= 0,
  );

  const offers = variants.map((variant) => ({
    "@type": "Offer",

    url,

    priceCurrency: "PKR",

    price: Number(variant.price),

    availability:
      Number(variant.stock) > 0
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",

    seller: {
      "@type": "Bakery",
      "@id": BAKERY_ID,
      name: SITE_NAME,
    },
  }));

  return {
    "@context": "https://schema.org",

    "@type": "Product",

    name: product.name,

    description,

    ...(image && {
      image: [image],
    }),

    url,

    brand: {
      "@type": "Brand",
      name: SITE_NAME,
    },

    manufacturer: {
      "@type": "Organization",
      "@id": BAKERY_ID,
      name: SITE_NAME,
    },

    ...(offers.length > 0 && {
      offers,
    }),
  };
}
