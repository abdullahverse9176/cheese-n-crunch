import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { db, menu, clean, fail } from "../../database";
import { photos } from "../../catalog";
import type { Choice, Profile } from "../../ordering";

function validOptions(list: Choice[]) {
  return (
    Array.isArray(list) &&
    list.length <= 20 &&
    list.every(
      (x) =>
        x &&
        clean(x.name, 40) &&
        x.name === x.name.trim() &&
        !x.name.includes("·") &&
        Number.isInteger(x.extra) &&
        x.extra >= 0 &&
        x.extra <= 100000,
    ) &&
    new Set(list.map((x) => x.name.toLowerCase())).size === list.length
  );
}

export async function saveProduct(data: Record<string, any>, file?: File) {
  let photo: Buffer | undefined;
  if (file?.size) {
    if (file.size > 5000000) return fail("Choose a photo under 5 MB.");
    try {
      const input = sharp(Buffer.from(await file.arrayBuffer()), {
        limitInputPixels: 25000000,
      });
      if (!["jpeg", "png", "webp"].includes((await input.metadata()).format))
        return fail("Use JPG, PNG or WebP.");
      photo = await input
        .rotate()
        .resize(1000, 1000, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 85 })
        .toBuffer();
    } catch {
      return fail("Could not read that photo.");
    }
  }
  const catalog = await menu();
  const creating = data.action === "create";
  const id = creating ? catalog.items.length : data.id;
  const previous = catalog.profiles[id];
  if (!Number.isInteger(id) || (!creating && !previous))
    return fail("Unknown item.");
  const { price, available } = data;
  const description = clean(data.description, 500);
  const name = clean(data.name ?? previous?.name, 70),
    category = clean(data.category ?? previous?.category, 35);
  if (
    !name ||
    !category ||
    !description ||
    !Number.isInteger(price) ||
    price < 1 ||
    price > 100000 ||
    typeof available !== "boolean"
  )
    return fail("Check name, category, description and price.");
  if (
    ["all", "our picks", "best sellers", "wishlist"].includes(
      category.toLowerCase(),
    )
  )
    return fail("Choose a different category.");
  if (
    catalog.profiles.some(
      (p, i) => i !== id && p.name.toLowerCase() === name.toLowerCase(),
    )
  )
    return fail("That name is already on the menu.");
  const variants = data.variants ?? previous?.variants ?? [],
    addons = data.addons ?? previous?.addons ?? [];
  if (
    !validOptions(variants) ||
    !validOptions(addons) ||
    (variants.length && variants[0].extra !== 0) ||
    (id === 1 && !variants.length)
  )
    return fail(
      "Use unique option names and a zero surcharge for the first size.",
    );
  const image = photo
    ? "/api/photos/" + id + "?v=" + randomUUID()
    : (data.image ?? previous?.image);
  if (
    !image ||
    (!photo && !photos.includes(image) && image !== previous?.image)
  )
    return fail("Upload a photo or select one from the gallery.");
  const profile: Profile = {
    name,
    category,
    image,
    variants: variants.map(({ name, extra }: Choice) => ({ name, extra })),
    addons: addons.map(({ name, extra }: Choice) => ({ name, extra })),
    hot: Boolean(data.hot ?? previous?.hot),
    featured: Boolean(data.featured ?? previous?.featured),
  };
  const sql = await db().connect();
  try {
    await sql.query("BEGIN");
    if (creating)
      await sql.query(
        "INSERT INTO products(id,price,available,description) VALUES($1,$2,$3,$4)",
        [id, price, +available, description],
      );
    else
      await sql.query(
        "UPDATE products SET price=$1,available=$2,description=$3 WHERE id=$4",
        [price, +available, description, id],
      );
    await sql.query(
      "INSERT INTO profiles(id,details,photo) VALUES($1,$2,$3) ON CONFLICT(id) DO UPDATE SET details=excluded.details,photo=coalesce(excluded.photo,profiles.photo)",
      [id, JSON.stringify(profile), photo ?? null],
    );
    await sql.query("COMMIT");
  } catch (err) {
    await sql.query("ROLLBACK");
    throw err;
  } finally {
    sql.release();
  }
}
