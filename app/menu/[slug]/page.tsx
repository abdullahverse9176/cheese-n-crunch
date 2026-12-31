import { slug } from "../../catalog";
import { menu } from "../../database";
import Configure from "../../configure";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ slug: string }> };
async function getId({ params }: Props) {
  const p = await params;
  const id = (await menu()).items.findIndex((_, i) => slug(i) === p.slug);
  if (id < 0) notFound();
  return id;
}
export async function generateMetadata(props: Props) {
  const [name, , price, description] = (await menu()).items[await getId(props)];
  return {
    title: name + " | Cheese N Crunch",
    description: name + " · Rs. " + price + ". " + description,
  };
}
export default async function Detail(props: Props) {
  return <Configure id={await getId(props)} />;
}
