import { items, slug } from "../../catalog";
import Configure from "../../configure";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return items.map((_, i) => ({ slug: slug(i) }));
}
type Props = { params: Promise<{ slug: string }> };
async function getId({ params }: Props) {
  const p = await params;
  const id = items.findIndex((_, i) => slug(i) === p.slug);
  if (id < 0) notFound();
  return id;
}
export async function generateMetadata(props: Props) {
  return { title: items[await getId(props)][0] + " | Cheese N Crunch" };
}
export default async function Detail(props: Props) {
  return <Configure id={await getId(props)} />;
}
