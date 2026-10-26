const ORIGIN = "https://assets.koalasbakery.com";

const WIDTHS = new Set([400, 600, 800, 1100, 1440]);

export default function cloudflareLoader({ src, width, quality }) {
  // Local Next.js assets don't need Cloudflare image transformations.
  if (src.startsWith("/") && !src.startsWith("//")) {
    return src;
  }

  if (!WIDTHS.has(width)) {
    throw new Error("Unsupported image width");
  }

  let url;

  try {
    url = new URL(src);
  } catch {
    throw new Error("Invalid image URL");
  }

  if (
    url.protocol !== "https:" ||
    url.origin !== ORIGIN ||
    url.username ||
    url.password ||
    url.search ||
    url.hash
  ) {
    throw new Error("Unapproved image URL");
  }

  const path = url.pathname.replace(/^\/+/, "");

  if (
    !path ||
    path.includes("\\") ||
    path.split("/").some((segment) => segment === "." || segment === "..") ||
    /%2f|%5c/i.test(path)
  ) {
    throw new Error("Invalid image path");
  }

  const imageQuality = quality ?? 85;

  if (
    !Number.isInteger(imageQuality) ||
    imageQuality < 1 ||
    imageQuality > 100
  ) {
    throw new Error("Invalid image quality");
  }

  return `${ORIGIN}/cdn-cgi/image/width=${width},quality=${imageQuality},format=auto/${path}`;
}
