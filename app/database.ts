import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { items, comboFor, defaultProfile } from "./catalog";
import type { Menu, Profile } from "./ordering";
let connection: DatabaseSync;
export function db() {
  if (connection) return connection;
  mkdirSync(".data", { recursive: true, mode: 0o700 });
  const sql = new DatabaseSync(process.env.ORDER_DB || ".data/shop.sqlite");
  sql.exec(`
 PRAGMA busy_timeout=5000;
 PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,price INTEGER,available INTEGER,description TEXT);
 CREATE TABLE IF NOT EXISTS profiles(id INTEGER PRIMARY KEY, details TEXT NOT NULL,photo BLOB);
 CREATE TABLE IF NOT EXISTS reviews(id INTEGER PRIMARY KEY,name TEXT,quote TEXT,stars INTEGER,approved INTEGER DEFAULT 0);
 CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,request TEXT UNIQUE,fingerprint TEXT,name TEXT,phone TEXT,address TEXT,mode TEXT,payment TEXT,lines TEXT,total INTEGER,fee INTEGER,discount INTEGER,status TEXT DEFAULT 'Pending',created TEXT DEFAULT CURRENT_TIMESTAMP,session TEXT,paid INTEGER DEFAULT 0);
 `);
  const seed = sql.prepare("INSERT OR IGNORE INTO products VALUES(?,?,1,?)");
  items.forEach(([, , price, desc], id) => seed.run(id, price, desc));
  connection = sql;
  return sql;
}
export function menu(): Menu {
  const rows = db()
    .prepare(
      "SELECT products.*,profiles.details FROM products LEFT JOIN profiles USING(id) ORDER BY id",
    )
    .all();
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
