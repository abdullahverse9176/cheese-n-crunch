import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: process.env.STORE_URL
      ? new URL("/sitemap.xml", process.env.STORE_URL).href
      : undefined,
  };
}
