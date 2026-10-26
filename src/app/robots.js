import { absoluteUrl } from "@/lib/site-config";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api/revalidate"],
      },
    ],

    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
