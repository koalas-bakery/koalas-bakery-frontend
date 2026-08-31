const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export async function getProductsForHomepage() {
  if (!apiUrl) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const response = await fetch(`${apiUrl}/api/products`, {
    next: {
      revalidate: 300,
      tags: ["products"],
    },
  });

  if (!response.ok) {
    throw new Error(`Unable to load products (${response.status})`);
  }

  const products = await response.json();
  if (!Array.isArray(products)) {
    throw new Error("The products response was invalid");
  }

  return products;
}
