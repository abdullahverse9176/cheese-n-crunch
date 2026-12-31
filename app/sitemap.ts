import type { MetadataRoute } from "next";
import { items, product } from "./catalog";
export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.STORE_URL;
  if (!base) return [];
  return [
    "/",
    "/menu",
    "/deals",
    "/build-pizza",
    "/about",
    "/contact",
    "/locations",
    "/reviews",
    ...items.map((_, i) => product(i)),
  ].map((path) => ({ url: new URL(path, base).href }));
}
