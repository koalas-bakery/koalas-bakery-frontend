const configuredSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://koalasbakery.com";

export const SITE_URL = new URL(configuredSiteUrl).origin;

export const SITE_NAME = "Koala's Bakery";

export const HOME_TITLE = "Koala's Bakery Gilgit | Cookies, Brownies & Cakes";

export const HOME_DESCRIPTION =
  "Koala's Bakery is a home-based bakery in Gilgit, Pakistan, offering cookies, brownies, muffins and cakes. Explore the menu and place your order online.";

export const PRODUCT_BASE_PATH = "";

export function absoluteUrl(path = "/") {
  return new URL(path, `${SITE_URL}/`).toString();
}

export function slugifyProductName(name) {
  return String(name ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function productUrl(product) {
  const slug =
    typeof product.slug === "string" && product.slug.trim()
      ? product.slug
      : slugifyProductName(product.name);

  if (!slug) {
    throw new Error(`Invalid product slug for product ${product.id}`);
  }

  return `/${encodeURIComponent(slug)}`;
}
