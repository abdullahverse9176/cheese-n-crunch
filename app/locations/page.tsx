import Link from "next/link";
import { MapPin } from "lucide-react";
export const metadata = {
  description:
    "Check branch details, opening hours and directions for Cheese N Crunch.",
  title: "Locations | Cheese N Crunch",
};
export default function Locations() {
  const address = process.env.RESTAURANT_ADDRESS;
  return (
    <section className="wrap split">
      <div>
        <strong>
          <MapPin />
          Locations
        </strong>
        <h1>
          Find <em>us</em>
        </h1>
        <p>
          {address ||
            "Our branch address and delivery areas haven’t been announced yet."}
        </p>
        {address && (
          <a
            className="pill"
            href={
              "https://www.google.com/maps/search/?api=1&query=" +
              encodeURIComponent(address)
            }
          >
            Get directions →
          </a>
        )}
      </div>
      <div className="panel">
        <h3>Opening hours</h3>
        <p>{process.env.RESTAURANT_HOURS || "Hours to be confirmed."}</p>
        <Link href="/contact">Contact us →</Link>
      </div>
    </section>
  );
}
