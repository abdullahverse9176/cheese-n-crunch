import { Pool } from "pg";
import { comboFor, defaultProfile } from "./catalog";
import type { Menu, Profile } from "./ordering";
const runtime = globalThis as typeof globalThis & { shopPool?: Pool };
export function db() {
  if (!process.env.DATABASE_URL) throw Error("DATABASE_URL required");
  return (runtime.shopPool ??= new Pool({
    connectionString: process.env.DATABASE_URL.replace(
      "sslmode=require",
      "sslmode=verify-full",
    ),
    max: 5,
    connectionTimeoutMillis: 15000,
    idleTimeoutMillis: 30000,
  }));
}
export async function menu(): Promise<Menu> {
  const rows = (
    await db().query(
      "SELECT products.*,profiles.details FROM products LEFT JOIN profiles USING(id) ORDER BY id",
    )
  ).rows;
  const profiles: Profile[] = rows.map((row, i) =>
    row.details ? JSON.parse(String(row.details)) : defaultProfile(i),
  );
  const disabled = rows.flatMap((_, i) =>
    !rows[i].available || comboFor(i)?.parts.some((p) => !rows[p].available)
      ? [i]
      : [],
  );
  return {
    profiles,
    items: profiles.map(({ name, category: type }, i) => [
      name,
      type,
      Number(rows[i].price),
      String(rows[i].description),
    ]),
    disabled,
    areas: (process.env.DELIVERY_AREAS || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean),
    whatsapp: (process.env.RESTAURANT_WHATSAPP || "").replace(/[+ ()-]/g, ""),
    cards: !!(
      process.env.STRIPE_SECRET_KEY &&
      process.env.STRIPE_WEBHOOK_SECRET &&
      process.env.STORE_URL
    ),
  };
}
export function json(value: unknown, status = 200) {
  return Response.json(value, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}
export function fail(error: string, status = 400) {
  return json({ error }, status);
}
export async function body(req: Request) {
  if (
    req.headers.get("content-type") !== "application/json" ||
    Number(req.headers.get("content-length")) > 32000
  )
    return {};
  const data = await req.json().catch(() => null);
  return data && typeof data === "object" ? data : {};
}
export function clean(x: unknown, max: number) {
  return typeof x === "string" && x.length <= max ? x.trim() : "";
}
