import { createHmac, timingSafeEqual } from "node:crypto";
import { db, fail, json } from "../../database";

// Stripe sends a signed snapshot even if the buyer closes the checkout tab.
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return fail("Webhook not configured", 503);
  const signatures = req.headers.get("stripe-signature")?.split(",") || [];
  const time = signatures.find((x) => x.startsWith("t="))?.slice(2);
  if (
    !time ||
    !/^\d+$/.test(time) ||
    Math.abs(Date.now() / 1000 - Number(time)) > 300
  )
    return fail("Invalid timestamp");
  const raw = await req.text();
  const expected = createHmac("sha256", secret)
    .update(time + "." + raw)
    .digest();
  if (
    !signatures.some(
      (x) =>
        /^v1=[a-f0-9]{64}$/.test(x) &&
        timingSafeEqual(expected, Buffer.from(x.slice(3), "hex")),
    )
  )
    return fail("Invalid signature");
  const event = JSON.parse(raw);
  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    if (session.payment_status === "paid" && session.currency === "pkr") {
      db()
        .prepare(
          "UPDATE orders SET paid=1 WHERE id=? AND session=? AND total*100=? AND payment='Card'",
        )
        .run(session.client_reference_id, session.id, session.amount_total);
    }
  }
  return json({ received: true });
}
