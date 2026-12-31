import { timingSafeEqual } from "node:crypto";
import { db, menu, body, clean, json, fail } from "../../database";
import { saveProduct } from "./products";
import { stages } from "../../ordering";
function authorized(req: Request) {
  const key = process.env.ADMIN_KEY;
  if (!key || key.length < 24) return false;
  const actual = Buffer.from(req.headers.get("authorization") || ""),
    expected = Buffer.from("Bearer " + key);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export function GET(req: Request) {
  if (!authorized(req)) return fail("Invalid admin key.", 401);
  const orders = db()
    .prepare(
      `SELECT id,name,phone,address,mode,status,lines,total,payment,paid,created FROM orders WHERE payment='Cash' OR paid=1 ORDER BY status IN ('Delivered','Collected','Cancelled'),rowid DESC LIMIT 500`,
    )
    .all()
    .map((row) => ({ ...row, lines: JSON.parse(String(row.lines)) }));
  const reviews = db()
    .prepare("SELECT * FROM reviews ORDER BY approved,id DESC LIMIT 200")
    .all();
  const products = db().prepare("SELECT * FROM products ORDER BY id").all();
  const report = db()
    .prepare(
      "SELECT count(*) completed,coalesce(sum(total),0) sales,count(distinct phone) customers FROM orders WHERE status IN ('Delivered','Collected')",
    )
    .get();
  return json({ orders, reviews, products, report, menu: menu() });
}
export async function POST(req: Request) {
  if (!authorized(req)) return fail("Invalid admin key.", 401);
  let data, file;
  if (req.headers.get("content-type")?.startsWith("multipart/form-data")) {
    if (Number(req.headers.get("content-length")) > 5100000)
      return fail("Choose a photo under 5 MB.");
    try {
      const form = await req.formData();
      data = JSON.parse(String(form.get("item")));
      const upload = form.get("photo");
      if (upload instanceof File) file = upload;
    } catch {
      return fail("Invalid form.");
    }
  } else data = await body(req);
  if (!data) return fail("Missing fields.");
  const { action, id, status } = data;
  if (action === "product" || action === "create") {
    const error = await saveProduct(data, file);
    return error ?? GET(req);
  }
  if (action === "order" && typeof id === "string") {
    const row = db()
      .prepare(
        "SELECT mode,status,payment FROM orders WHERE id=? AND (payment='Cash' OR paid=1)",
      )
      .get(id);
    if (!row) return fail("Unknown order.");
    const flow = stages(String(row.mode)),
      i = flow.indexOf(String(row.status));
    if (
      i < 0 ||
      i === flow.length - 1 ||
      !(
        status === flow[i + 1] ||
        (status === "Cancelled" && row.payment === "Cash")
      )
    )
      return fail("Invalid order transition.");
    db().prepare("UPDATE orders SET status=? WHERE id=?").run(status, id);
  } else if (Number.isInteger(id) && ["approve", "delete"].includes(action)) {
    db()
      .prepare(
        action === "approve"
          ? "UPDATE reviews SET approved=1 WHERE id=?"
          : "DELETE FROM reviews WHERE id=?",
      )
      .run(id);
  } else return fail("Check the submitted fields.");
  return GET(req);
}
