import { createHash, randomUUID } from "node:crypto";
import { db, menu, json, fail, body, clean } from "../../database";
import { surcharge } from "../../ordering";

const stripe = "https://api.stripe.com/v1/checkout/sessions";
const auth = () => ({
  Authorization: "Bearer " + process.env.STRIPE_SECRET_KEY,
});
async function checkout(id: string, total: number) {
  const back = new URL("/track-order#" + id, process.env.STORE_URL).href;
  const response = await fetch(stripe, {
    method: "POST",
    headers: { ...auth(), "Idempotency-Key": id },
    signal: AbortSignal.timeout(10000),
    body: new URLSearchParams({
      mode: "payment",
      success_url: back,
      cancel_url: back,
      client_reference_id: id,
      "payment_method_types[0]": "card",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "pkr",
      "line_items[0][price_data][unit_amount]": String(total * 100),
      "line_items[0][price_data][product_data][name]":
        "Cheese N Crunch " + id.slice(0, 8),
    }),
  });
  if (!response.ok) throw Error("Checkout unavailable");
  const session = await response.json();
  await db().query("UPDATE orders SET session=$1 WHERE id=$2", [
    session.id,
    id,
  ]);
  return session.url;
}
export async function POST(req: Request) {
  const data = await body(req);
  const { lines, mode, payment, request, code } = data;
  const name = clean(data.name, 80),
    phone = clean(data.phone, 18).replace(" ", "").replace(/^\+92/, "0");
  let address = mode === "Delivery" ? clean(data.address, 300) : "";
  if (
    !name ||
    !/^03\d{9}$/.test(phone) ||
    !["Pickup", "Delivery"].includes(mode) ||
    (mode === "Delivery" && address.length < 6)
  )
    return fail("Check your contact and delivery details.");
  if (
    typeof request !== "string" ||
    !Array.isArray(lines) ||
    !lines.length ||
    lines.length > 50 ||
    !["", "CRUNCH10"].includes(code) ||
    !/^[-a-f0-9]{36}$/.test(clean(request, 36))
  )
    return fail("Invalid order.");
  const catalog = await menu();
  if (payment !== "Cash" && !(payment === "Card" && catalog.cards))
    return fail("Payment method unavailable.");
  let subtotal = 0;
  const summary: string[] = [];
  for (const line of lines) {
    const { id, qty, option } = line ?? {};
    const item = catalog.items[id];
    if (
      !Number.isInteger(id) ||
      !item ||
      catalog.disabled.includes(id) ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > 99
    )
      return fail("Check item availability and quantities (1–99).");
    const extra = surcharge(id, option, catalog.profiles[id]);
    if (extra === null) return fail("Invalid customization.");
    const amount = (item[2] + extra) * qty;
    subtotal += amount;
    summary.push(
      [qty + " × " + item[0], option, "Rs. " + amount]
        .filter(Boolean)
        .join(" · "),
    );
  }
  const discount = code ? Math.round(subtotal * 0.1) : 0,
    fee = mode === "Delivery" ? 99 : 0,
    total = subtotal + fee - discount;
  if (total !== data.total)
    return fail("Prices changed. Reload and check your order.", 409);
  if (mode === "Delivery" && catalog.areas.length) {
    if (!catalog.areas.includes(data.area))
      return fail("Select a delivery area.");
    address = data.area + " · " + address;
  }
  const fingerprint = createHash("sha256")
    .update(
      JSON.stringify([name, phone, address, mode, payment, summary, total]),
    )
    .digest("hex");
  await db().query(
    "INSERT INTO orders(id,request,fingerprint,name,phone,address,mode,payment,lines,total,fee,discount) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT(request) DO NOTHING",
    [
      randomUUID(),
      request,
      fingerprint,
      name,
      phone,
      address,
      mode,
      payment,
      JSON.stringify(summary),
      total,
      fee,
      discount,
    ],
  );
  const row = (
    await db().query(
      "SELECT id,fingerprint,paid,status FROM orders WHERE request=$1",
      [request],
    )
  ).rows[0]!;
  if (row.fingerprint !== fingerprint)
    return fail("Order already submitted. Check your order history.", 409);
  const id = String(row.id);
  if (payment === "Card" && !row.paid && row.status === "Pending") {
    try {
      return json({ id, url: await checkout(id, total) });
    } catch {
      return fail("Card service unavailable. Retry or use cash.", 503);
    }
  }
  return json({ id }, 201);
}
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") || "";
  const row = (
    await db().query(
      "SELECT id,lines,total,mode,fee,discount,payment,paid,created,status,session FROM orders WHERE id=$1",
      [id],
    )
  ).rows[0];
  if (!row) return fail("Order not found.", 404);
  const { session, ...receipt } = row;
  let url;
  if (session && !row.paid) {
    try {
      const response = await fetch(stripe + "/" + session, {
        headers: auth(),
        cache: "no-store",
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) throw Error();
      const result = await response.json();
      if (
        result.client_reference_id === id &&
        result.amount_total === Number(row.total) * 100 &&
        result.currency === "pkr"
      ) {
        if (result.payment_status === "paid") {
          await db().query("UPDATE orders SET paid=1 WHERE id=$1", [id]);
          receipt.paid = 1;
        } else url = result.url;
      }
    } catch {
      return fail("Payment verification pending. Retrying…", 503);
    }
  }
  return json({ ...receipt, lines: JSON.parse(String(row.lines)), url });
}
