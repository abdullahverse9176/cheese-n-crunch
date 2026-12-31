import Link from "next/link";
import { Browse } from "../browse";
export const metadata = {
  description:
    "Search burgers, pizzas, wings, fries and wraps. Compare prices and save your favourites.",
  title: "Menu | Cheese N Crunch",
};
export default function Menu() {
  return (
    <section className="wrap menu">
      <h1>
        Our <em>Menu</em>
      </h1>
      <Browse search />
      <div className="banner">
        <h2>Make it yours.</h2>
        <Link className="pill" href="/build-pizza">
          Build a pizza →
        </Link>
        <Link href="/deals">See deals →</Link>
      </div>
    </section>
  );
}
