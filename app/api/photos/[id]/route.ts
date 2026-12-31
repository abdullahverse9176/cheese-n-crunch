import { db } from "../../../database";
export function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return params.then(async ({ id }) => {
    if (!/^\d{1,9}$/.test(id)) return new Response(null, { status: 404 });
    const photo = (
      await db().query("SELECT photo FROM profiles WHERE id=$1", [id])
    ).rows[0]?.photo;
    if (!(photo instanceof Uint8Array))
      return new Response(null, { status: 404 });
    return new Response(new Uint8Array(photo), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=3600",
      },
    });
  });
}
