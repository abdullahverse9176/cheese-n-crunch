import { Deal, MoreDeals } from "../browse";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Food } from "../food";

export const metadata = {
  description:
    "Compare burger, pizza and wrap combos with fries or wings and see your savings.",
  title: "Deals | Cheese N Crunch",
};
const upcoming = [
  ["Pizza Pair", "Two regular Chicken Fajita pizzas for sharing.", 1],
  ["Wing Night", "Twelve Buffalo Wings with a side of loaded fries.", 4],
  ["Wrap Duo", "Two Crunch Wraps and two servings of loaded fries.", 3],
] as const;

export default function Deals() {
  return (
    <section className="wrap menu deals-page">
      <h1>
        Hot <em>Deals</em>
      </h1>
      <a className="story-link" href="#upcoming">
        See upcoming deals ↓
      </a>
      <Deal />
      <MoreDeals />
      <section id="upcoming">
        <h2>
          Upcoming <em>Deals</em>
        </h2>
        <p>
          Preview the next combos. Prices and launch dates are yet to be
          confirmed.
        </p>
        <div className="grid">
          {upcoming.map(([name, description, id]) => (
            <article key={name}>
              <strong>
                <Clock size={17} /> Coming soon
              </strong>
              <Food id={id} />
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>
      <Link className="pill" href="/menu">
        Explore the full menu →
      </Link>
    </section>
  );
}
