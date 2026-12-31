import { db, body, clean, json, fail } from "../../database";
export function GET() {
  return json(
    db()
      .prepare(
        "SELECT id,name,quote,stars FROM reviews WHERE approved=1 ORDER BY id DESC LIMIT 100",
      )
      .all(),
  );
}
export async function POST(req: Request) {
  const data = await body(req);
  const quote = clean(data.quote, 500),
    name = clean(data.name, 50);
  if (!quote || !name || ![1, 2, 3, 4, 5].includes(data.stars))
    return fail("Check your name, rating and review.");
  db()
    .prepare("INSERT INTO reviews(name,quote,stars) VALUES(?,?,?)")
    .run(name, quote, data.stars);
  return json({ ok: true }, 201);
}
