import { Deal, MoreDeals } from "../browse";
import Link from "next/link";
import { Clock } from "lucide-react";
import { Food } from "../food";
import { upcomingDeals } from "../upcoming";
import { connection } from "next/server";

export const metadata = {
  description:
    "Compare burger, pizza and wrap combos with fries or wings and see your savings.",
  title: "Deals | Cheese N Crunch",
};

export default async function Deals() {
  await connection();
  const upcoming = await upcomingDeals();
  return (
    <section className="wrap menu deals-page">
      <h1>
        Hot <em>Deals</em>
      </h1>
      {!!upcoming.length && (
        <a className="story-link" href="#upcoming">
          See upcoming deals ↓
        </a>
      )}
      <Deal />
      <MoreDeals />
      {!!upcoming.length && (
        <section id="upcoming">
          <h2>
            Upcoming <em>Deals</em>
          </h2>
          <p>Preview the next combos before they’re available to order.</p>
          <div className="grid">
            {upcoming.map(
              ({ name, description, id, product, price, launch }) => (
                <article key={id}>
                  <strong>
                    <Clock size={17} />{" "}
                    {launch
                      ? "Launch · " +
                        new Date(launch).toLocaleDateString("en-GB", {
                          dateStyle: "medium",
                          timeZone: "UTC",
                        })
                      : "Coming soon"}
                  </strong>
                  <Food id={product} />
                  <h3>{name}</h3>
                  <p>{description}</p>
                  {price && (
                    <strong>Rs. {price.toLocaleString("en-PK")}</strong>
                  )}
                </article>
              ),
            )}
          </div>
        </section>
      )}
      <Link className="pill" href="/menu">
        Explore the full menu →
      </Link>
    </section>
  );
}
