import { getProductSummaries } from "@/helpers/product-cache";
import {
  absoluteUrl,
  PRODUCT_BASE_PATH,
  slugifyProductName,
} from "@/lib/site-config";

export const revalidate = 3600;

export default async function sitemap() {
  const products = await getProductSummaries();

  const seenSlugs = new Set();

  const productEntries = products
    .filter(
      (product) =>
        product &&
        typeof product.name === "string" &&
        product.name.trim() &&
        product.is_active !== false,
    )
    .map((product) => {
      const slug =
        typeof product.slug === "string" && product.slug.trim()
          ? product.slug
          : slugifyProductName(product.name);

      if (!slug) {
        throw new Error(
          `Unable to generate an SEO slug for product "${product.name}".`,
        );
      }

      if (seenSlugs.has(slug)) {
        throw new Error(
          `Duplicate product slug "${slug}". Product slugs must be unique.`,
        );
      }

      seenSlugs.add(slug);

      const entry = {
        url: absoluteUrl(`${PRODUCT_BASE_PATH}/${slug}`),
      };

      // Only include lastModified when the API provides a real timestamp.
      if (product.updated_at) {
        const updatedAt = new Date(product.updated_at);

        if (!Number.isNaN(updatedAt.getTime())) {
          entry.lastModified = updatedAt;
        }
      }

      return entry;
    });

  return [
    {
      url: absoluteUrl("/"),
    },
    ...productEntries,
  ];
}
