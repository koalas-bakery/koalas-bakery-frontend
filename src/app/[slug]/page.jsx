import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { getProductViaServiceBinding } from "@/helpers/server-products";
import ProductPurchaseControls from "@/components/home/ProductPurchaseControls";
import { getProductSeo, getProductJsonLd } from "@/lib/product-seo";
import { SITE_NAME } from "@/lib/site-config";

export const dynamic = "force-dynamic";

// const getProduct = cache(async (slug) => {
//   try {
//     return await productsApi.single(slug, { cache: "no-store" });
//   } catch (error) {
//     if (error.status === 404) return null;
//     throw error;
//   }
// });

const getProduct = cache(async (slug) => {
  try {
    // return await productsApi.single(slug, {
    //   cache: "no-store",
    // });
    return await getProductViaServiceBinding(slug);
  } catch (error) {
    if (error?.status === 404) return null;

    console.error("[ProductPage] Product fetch failed", {
      slug,
      name: error?.name,
      message: error?.message,
      status: error?.status,
      code: error?.code,
      stack: error?.stack,
    });

    throw error;
  }
});

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return {
      title: "Product Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const { url, image, title, description } = getProductSeo(product, slug);

  return {
    title,

    description,

    alternates: {
      canonical: url,
    },

    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url,
      title: `${product.name} | Koala's Bakery Gilgit`,
      description,
      ...(image && { images: [{ url: image, alt: product.name }] }),
    },

    twitter: {
      card: image ? "summary_large_image" : "summary",
      title: `${product.name} | Koala's Bakery`,
      description,
      ...(image && { images: [image] }),
    },
  };
}

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) notFound();

  return (
    <div className="min-h-screen font-fredoka text-[#3E2723]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(getProductJsonLd(product, slug)).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      <main
        className="relative px-4 py-30 pb-[30vw] sm:pb-[20vw] lg:pb-[10vw]"
        style={{ backgroundColor: product.accent_color }}
      >
        <div className="mx-auto max-w-6xl flex flex-col md:flex-row md:items-center md:justify-center md:gap-20">
          <div className="relative aspect-square w-full shrink-0 max-h-96 sm:max-h-[32rem] md:aspect-square md:max-h-[32rem] md:w-1/2 lg:aspect-auto lg:min-h-[600px] lg:max-h-none">
            <Image
              src={`${process.env.NEXT_PUBLIC_R2_URL}/${product.image_key}`}
              alt={product.name}
              fill
              eager
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-contain"
            />
          </div>

          <div className="flex w-full flex-col md:w-1/2">
            <span className="mb-4 inline-flex items-center rounded-full bg-[#fff] px-4 py-1.5 font-fredoka text-xs lg:text-sm tracking-[0.8px] font-bold text-[#3E2723] w-fit shadow-[0_0_10px_rgba(62,39,35,0.05)] uppercase">
              {product.type}
            </span>

            <h1 className="font-dynapuff font-bold leading-[1.05] tracking-[-1px] text-[#3E2723] text-4xl sm:text-[52px] md:text-5xl lg:text-6xl">
              {product.name}
            </h1>

            <p className="mt-5 font-fredoka text-base font-medium leading-[1.45] text-[#3E2723]/90 lg:text-xl">
              {product.description}
            </p>

            <ProductPurchaseControls key={product.id} product={product} />
          </div>
        </div>

        <svg
          className="pointer-events-none absolute -bottom-px left-0 block h-auto w-full"
          viewBox="0 90 1617 120"
          aria-hidden="true"
        >
          <path
            d="M0 135 C 30 124, 50 121, 70 121 C 150 121, 250 167, 430 167 C 560 167, 640 140, 720 128 C 760 122, 790 120, 820 120 C 960 120, 1050 150, 1140 165 C 1180 172, 1220 175, 1250 175 C 1400 175, 1520 140, 1617 103 L1617 210 L0 210 Z"
            fill="white"
          />
        </svg>
      </main>

      <div className="h-16" aria-hidden="true" />
    </div>
  );
}
