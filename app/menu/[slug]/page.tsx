import { items, slug } from "../../catalog";
import { menu } from "../../database";
import Configure from "../../configure";
import { notFound } from "next/navigation";
export function generateStaticParams() {
  return items.map((_, i) => ({ slug: slug(i) }));
}
type Props = { params: Promise<{ slug: string }> };
async function getId({ params }: Props) {
  const p = await params;
  const id = menu().items.findIndex((_, i) => slug(i) === p.slug);
  if (id < 0) notFound();
  return id;
}
export async function generateMetadata(props: Props) {
  const [name, , price, description] = menu().items[await getId(props)];
  return {
    title: name + " | Cheese N Crunch",
    description: name + " · Rs. " + price + ". " + description,
  };
}
export default async function Detail(props: Props) {
  return <Configure id={await getId(props)} />;
}
