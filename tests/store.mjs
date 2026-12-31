import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHmac, randomUUID } from "node:crypto";
import pg from "pg";
import { setTimeout as wait } from "node:timers/promises";
const dir = mkdtempSync(join(tmpdir(), "cnc-"));
const bin = execFileSync("pg_config", ["--bindir"], {
  encoding: "utf8",
}).trim();
const cluster = join(dir, "data");
const database =
  "postgresql://postgres@localhost/postgres?host=" + encodeURIComponent(dir);
execFileSync(join(bin, "initdb"), [
  "-U",
  "postgres",
  "-A",
  "trust",
  "-D",
  cluster,
]);
const ctl = (...args) =>
  execFileSync(join(bin, "pg_ctl"), ["-D", cluster, ...args]);
ctl("-l", join(dir, "server.log"), "-o", `-k ${dir} -h ''`, "start");
process.on("exit", () => {
  ctl("-m", "fast", "stop");
  rmSync(dir, { recursive: true, force: true });
});
execFileSync(process.execPath, ["scripts/migrate.mjs"], {
  env: { ...process.env, DATABASE_URL: database },
  stdio: "inherit",
});
const secret = randomUUID();
const port = String(20000 + Math.floor(Math.random() * 20000));
const url = "http://127.0.0.1:" + port;
const child = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", port],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      DATABASE_URL: database,
      DELIVERY_AREAS: "Test Area",
      ADMIN_KEY: secret,
      STRIPE_SECRET_KEY: "",
      STRIPE_WEBHOOK_SECRET: secret,
    },
  },
);
async function api(path, body, status = 200, headers = {}) {
  const res = await fetch(url + "/api/" + path, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  assert.equal(res.status, status, JSON.stringify(data));
  return data;
}
const admin = (body, status) =>
  api("admin", body, status, { authorization: "Bearer " + secret });
try {
  for (let i = 0; i < 60; i++) {
    if (child.exitCode !== null) throw Error("Test server stopped");
    if (await fetch(url + "/api/reviews").catch(() => null)) break;
    await wait(150);
  }
  for (const path of [
    "/",
    "/admin",
    "/admin/upcoming-deals",
    "/menu/chicken-fajita",
    "/checkout",
    "/track-order",
    "/reviews",
    "/deals",
  ])
    assert.equal((await fetch(url + path)).status, 200, path);
  await api("admin", undefined, 401);
  await api("admin", { action: "delete", id: 1 }, 401);
  const dealsPage = async () => (await fetch(url + "/deals")).text();
  assert.match(await dealsPage(), /Pizza Pair/);
  const draft = {
    action: "saveDeal",
    name: "Test Feast",
    description: "Three wraps",
    product: 3,
    price: 1200,
    launch: "2099-01-01",
    published: 0,
  };
  await admin({ ...draft, price: -1 }, 400);
  await admin({ ...draft, launch: "2099-02-30" }, 400);
  const created = (await admin(draft)).upcoming.find(
    (d) => d.name === draft.name,
  );
  assert.doesNotMatch(await dealsPage(), /Test Feast/);
  const published = { ...draft, id: created.id, published: 1 };
  await admin(published);
  assert.match(await dealsPage(), /Test Feast/);
  await admin({ ...published, launch: "2000-01-01" });
  assert.doesNotMatch(await dealsPage(), /Test Feast/);
  assert.equal(
    (await admin({ action: "deleteDeal", id: created.id })).upcoming.length,
    3,
  );
  const order = {
    name: "Test",
    address: "Test Street",
    area: "Test Area",
    phone: "0300 1234567",
    payment: "Cash",
    mode: "Delivery",
    request: randomUUID(),
    code: "CRUNCH10",
    lines: [
      { id: 1, qty: 2, option: "Large · Classic · Extra cheese", extra: -1000 },
    ],
    total: 2797,
  };
  await api("orders", { ...order, total: 1 }, 409);
  await api("orders", { ...order, payment: "Card" }, 400);
  await api(
    "orders",
    { ...order, lines: [{ id: 1, qty: 1, option: "Invalid" }] },
    400,
  );
  await api("orders", { ...order, area: "Unknown" }, 400);
  const { id } = await api("orders", order, 201);
  assert.equal((await api("orders", order, 201)).id, id);
  assert.equal((await admin()).orders.length, 1);
  const receipt = await api("orders?id=" + id);
  assert.equal(receipt.phone, undefined);
  assert.equal(receipt.total, 2797);
  await admin({ action: "order", id, status: "Delivered" }, 400);
  for (const status of [
    "Accepted",
    "Preparing",
    "Out for delivery",
    "Delivered",
  ])
    await admin({ action: "order", id, status });
  assert.equal((await admin()).report.sales, 2797);
  assert.equal((await api("orders?id=" + id)).status, "Delivered");
  await admin({
    action: "product",
    id: 1,
    description: "Test pizza",
    price: 999,
    available: false,
  });
  await api("orders", { ...order, request: randomUUID() }, 400);
  const pickup = await api(
    "orders",
    {
      ...order,
      mode: "Pickup",
      lines: [{ id: 0, qty: 1, option: "" }],
      code: "",
      total: 549,
      request: randomUUID(),
    },
    201,
  );
  await admin({ action: "order", id: pickup.id, status: "Cancelled" });
  await api("reviews", { name: "Guest", quote: "Excellent", stars: 5 }, 201);
  assert.equal((await api("reviews")).length, 0);
  await admin({ action: "approve", id: 1 });
  assert.equal((await api("reviews")).length, 1);
  const db = new pg.Client({ connectionString: database });
  await db.connect();
  await db.query(
    "UPDATE orders SET session='cs_test',payment='Card',status='Pending' WHERE id=$1",
    [pickup.id],
  );
  await db.end();
  const event = {
    type: "checkout.session.completed",
    data: {
      object: {
        id: "cs_test",
        payment_status: "paid",
        currency: "pkr",
        amount_total: 54900,
        client_reference_id: pickup.id,
      },
    },
  };
  await api("stripe", event, 400);
  const t = Math.floor(Date.now() / 1000);
  const signature = createHmac("sha256", secret)
    .update(t + "." + JSON.stringify(event))
    .digest("hex");
  await api("stripe", event, 200, {
    "stripe-signature": "t=" + t + ",v1=" + signature,
  });
  assert.equal((await api("orders?id=" + pickup.id)).paid, 1);
  console.log("Store integration checks passed");
} finally {
  child.kill();
  await new Promise((resolve) =>
    child.exitCode !== null ? resolve() : child.once("exit", resolve),
  );
}
