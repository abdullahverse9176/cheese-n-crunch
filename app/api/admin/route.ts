import { upcomingDeals, changeDeal } from "../../upcoming";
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
export async function GET(req: Request) {
  if (!authorized(req)) return fail("Invalid admin key.", 401);
  const orders = (
    await db().query(
      `SELECT id,name,phone,address,mode,status,lines,total,payment,paid,created FROM orders WHERE payment='Cash' OR paid=1 ORDER BY status IN ('Delivered','Collected','Cancelled'),sequence_id DESC LIMIT 500`,
    )
  ).rows.map((row) => ({ ...row, lines: JSON.parse(String(row.lines)) }));
  const reviews = (
    await db().query(
      "SELECT * FROM reviews ORDER BY approved,id DESC LIMIT 200",
    )
  ).rows;
  const products = (await db().query("SELECT * FROM products ORDER BY id"))
    .rows;
  const report = (
    await db().query(
      "SELECT count(*)::int completed,coalesce(sum(total),0)::float8 sales,count(distinct phone)::int customers FROM orders WHERE status IN ('Delivered','Collected')",
    )
  ).rows[0];
  return json({
    upcoming: await upcomingDeals(true),
    orders,
    reviews,
    products,
    report,
    menu: await menu(),
  });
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
  if (action === "saveDeal" || action === "deleteDeal") {
    return (await changeDeal(data)) ?? GET(req);
  }
  if (action === "product" || action === "create") {
    const error = await saveProduct(data, file);
    return error ?? GET(req);
  }
  if (action === "order" && typeof id === "string") {
    const row = (
      await db().query(
        "SELECT mode,status,payment FROM orders WHERE id=$1 AND (payment='Cash' OR paid=1)",
        [id],
      )
    ).rows[0];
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
    await db().query("UPDATE orders SET status=$1 WHERE id=$2", [status, id]);
  } else if (Number.isInteger(id) && ["approve", "delete"].includes(action)) {
    await db().query(
      action === "approve"
        ? "UPDATE reviews SET approved=1 WHERE id=$1"
        : "DELETE FROM reviews WHERE id=$1",
      [id],
    );
  } else return fail("Check the submitted fields.");
  return GET(req);
}
