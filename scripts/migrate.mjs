import pg from "pg";
import { DatabaseSync } from "node:sqlite";
import { items } from "../app/catalog.ts";

if (!process.env.DATABASE_URL) throw Error("DATABASE_URL required");
const client = new pg.Client({
  connectionString: process.env.DATABASE_URL.replace(
    "sslmode=require",
    "sslmode=verify-full",
  ),
  connectionTimeoutMillis: 15000,
});
const tables = ["products", "profiles", "orders", "reviews", "upcoming_deals"];
const query = (sql, args) => client.query(sql, args);
let source;
try {
  await client.connect();
  await query("BEGIN");
  await query("SELECT pg_advisory_xact_lock(724615)");
  if (
    (await query("SELECT to_regclass('cnc_schema_v1') AS version")).rows[0]
      .version
  ) {
    console.log("Already initialized. No changes.");
  } else {
    await query(`
      CREATE TABLE cnc_schema_v1 (installed_at timestamptz default now());
      INSERT INTO cnc_schema_v1 DEFAULT VALUES;
      CREATE TABLE products(id integer PRIMARY KEY, price integer, available integer, description text);
      CREATE TABLE profiles(id integer PRIMARY KEY REFERENCES products, details text NOT NULL, photo bytea);
      CREATE TABLE reviews(id serial PRIMARY KEY,name text,quote text,stars integer,approved integer DEFAULT 0);
      CREATE TABLE orders(sequence_id bigserial UNIQUE,id text PRIMARY KEY,request text UNIQUE,fingerprint text,name text,phone text,address text,mode text,payment text,lines text,total integer,fee integer,discount integer,status text DEFAULT 'Pending',created text DEFAULT to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD HH24:MI:SS'),session text,paid integer DEFAULT 0);
      CREATE TABLE upcoming_deals(id serial PRIMARY KEY,name text NOT NULL,description text NOT NULL,product integer NOT NULL REFERENCES products,price bigint,launch text,published integer NOT NULL);
    `);
    if (process.argv[2]) {
      source = new DatabaseSync(process.argv[2], { readOnly: true });
      source.exec("BEGIN");
    }
    for (const table of tables) {
      let rows = [];
      if (
        source &&
        source
          .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
          .get(table)
      )
        rows = source
          .prepare("SELECT * FROM " + table + " ORDER BY rowid")
          .all();
      else if (table === "products")
        rows = items.map(([, , price, description], id) => ({
          id,
          price,
          description,
          available: 1,
        }));
      else if (table === "upcoming_deals")
        rows = [
          ["Pizza Pair", "Two regular Chicken Fajita pizzas for sharing.", 1],
          [
            "Wing Night",
            "Twelve Buffalo Wings with a side of loaded fries.",
            4,
          ],
          ["Wrap Duo", "Two Crunch Wraps and two servings of loaded fries.", 3],
        ].map(([name, description, product], i) => ({
          id: i + 1,
          name,
          description,
          product,
          published: 1,
        }));
      for (const row of rows) {
        const columns = Object.keys(row).map((k) => pg.escapeIdentifier(k));
        await query(
          `INSERT INTO ${table} (${columns}) VALUES (${columns.map((_, i) => "$" + (i + 1))})`,
          Object.values(row),
        );
      }
      if (table === "reviews" || table === "upcoming_deals")
        await query(
          `SELECT setval(pg_get_serial_sequence('${table}','id'),coalesce(max(id),0)+1,false) FROM ${table}`,
        );
      const count = (await query("SELECT count(*)::int AS n FROM " + table))
        .rows[0].n;
      if (count !== rows.length) throw Error("Count mismatch");
    }
  }
  await query("COMMIT");
  for (const table of tables)
    console.log(
      table,
      (await query("SELECT count(*) FROM " + table)).rows[0].count,
    );
} catch (error) {
  console.error("Database setup failed", error.code ?? error.name);
  process.exitCode = 1;
} finally {
  source?.close();
  await client.end();
}
