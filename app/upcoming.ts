import { clean, db, fail } from "./database";

export type UpcomingDeal = {
  id: number;
  name: string;
  description: string;
  product: number;
  price: number | null;
  launch: string | null;
  published: number;
};

export async function upcomingDeals(admin = false) {
  const { rows } = await db().query<UpcomingDeal>(
    `SELECT id, name, description, product, price::float8 AS price, launch, published
     FROM upcoming_deals
     WHERE $1::boolean OR (
       published = 1 AND (
         launch IS NULL OR launch > to_char(now() AT TIME ZONE 'Asia/Karachi', 'YYYY-MM-DD')
       )
     )
     ORDER BY launch NULLS LAST, id`,
    [admin],
  );
  return rows;
}

export async function changeDeal(data: Record<string, unknown>) {
  const { id, product, price, launch, published } = data;
  if (id !== undefined && (typeof id !== "number" || !Number.isSafeInteger(id)))
    return fail("Invalid deal.");
  if (data.action === "deleteDeal") {
    if (
      !id ||
      !(
        await db().query("DELETE FROM upcoming_deals WHERE id=$1", [Number(id)])
      ).rowCount
    )
      return fail("Deal not found.");
    return;
  }
  const name = clean(data.name, 80),
    description = clean(data.description, 300);
  if (!name || !description) return fail("Enter a name and description.");
  if (
    typeof product !== "number" ||
    !Number.isSafeInteger(product) ||
    !(await db().query("SELECT id FROM products WHERE id=$1", [product]))
      .rows[0]
  )
    return fail("Choose a menu photo.");
  if (
    price !== null &&
    (typeof price !== "number" || !Number.isSafeInteger(price) || price < 1)
  )
    return fail("Enter a positive whole price.");
  if (
    launch !== null &&
    (typeof launch !== "string" ||
      !/^\d{4}-\d{2}-\d{2}$/.test(launch) ||
      !Number.isFinite(Date.parse(launch)) ||
      new Date(launch).toISOString().slice(0, 10) !== launch)
  )
    return fail("Invalid launch date.");
  if (published !== 0 && published !== 1) return fail("Invalid visibility.");
  const fields = [
    name,
    description,
    product,
    price as number | null,
    launch as string | null,
    published,
  ];
  if (id === undefined)
    await db().query(
      "INSERT INTO upcoming_deals(name,description,product,price,launch,published) VALUES($1,$2,$3,$4,$5,$6)",
      [...fields],
    );
  else if (
    !(
      await db().query(
        "UPDATE upcoming_deals SET name=$1,description=$2,product=$3,price=$4,launch=$5,published=$6 WHERE id=$7",
        [...fields, Number(id)],
      )
    ).rowCount
  )
    return fail("Deal not found.");
}
