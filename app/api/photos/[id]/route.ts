import { db } from "../../../database";
export function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  return params.then(({ id }) => {
    const photo = db()
      .prepare("SELECT photo FROM profiles WHERE id=?")
      .get(id)?.photo;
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
