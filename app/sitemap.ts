import type { MetadataRoute } from "next";
import { menu } from "./database";
export const dynamic = "force-dynamic";
import { product } from "./catalog";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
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
    ...(await menu()).items.map((_, i) => product(i)),
  ].map((path) => ({ url: new URL(path, base).href }));
}
