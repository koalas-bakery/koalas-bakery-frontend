import { productsApi } from "@/helpers/api";

export async function getProductSummaries() {
  const products = await productsApi.all({
    cache: "force-cache",
    next: {
      tags: ["product-summaries"],
    },
  });

  if (!Array.isArray(products)) {
    throw new Error("Invalid products response.");
  }

  return products;
}
