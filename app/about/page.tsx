import Link from "next/link";
import { Food } from "../food";
export const metadata = {
  description:
    "Meet Cheese N Crunch and discover our signature chicken burgers, wraps and loaded fries.",
  title: "About us | Cheese N Crunch",
};
export default function About() {
  return (
    <section className="wrap split">
      <div className="photo">
        <Food id={3} />
      </div>
      <div>
        <strong>About Cheese N Crunch</strong>
        <h1>
          Soft melts.
          <br />
          <em>Big crunch.</em>
        </h1>
        <p>
          Our favourite bite starts with a crisp chicken crust, a slice of
          melting cheddar and a little heat from spicy mayo.
        </p>
        <p>
          That pairing runs through our menu, from the Crunch Zinger to golden
          fries layered with cheese and jalapeños.
        </p>
        <Link className="pill" href="/menu">
          Find your favourite →
        </Link>
      </div>
    </section>
  );
}
