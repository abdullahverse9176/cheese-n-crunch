import { Deal } from "../browse";
import Link from "next/link";
import { items } from "../catalog";
export const metadata = { title: "Deals | Cheese N Crunch" };
export default function Deals() {
  return (
    <section className="wrap menu">
      <h1>
        Hot <em>Deals</em>
      </h1>
      <Deal />
      <h3>Save Rs. {items[0][2] + items[2][2] - items[5][2]} with the combo</h3>
      <Link href="/menu">Explore the full menu →</Link>
    </section>
  );
}
