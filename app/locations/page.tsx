import Link from "next/link";
import { MapPin } from "lucide-react";

export const metadata = {
  description:
    "Find Cheese N Crunch on Google Maps. Open Saturday through Thursday, closed Friday.",
  title: "Locations | Cheese N Crunch",
};

export default function Locations() {
  const address = process.env.RESTAURANT_ADDRESS;
  return (
    <section className="wrap split">
      <div>
        <strong>
          <MapPin />
          Cheese N Crunch
        </strong>
        <h1>
          Find <em>us</em>
        </h1>
        {address && <p>{address}</p>}
        <div className="branch-hours">
          <strong>Saturday – Thursday</strong>
          <p>
            Dine-In <b>{process.env.DINE_IN_HOURS || "11 AM – 11 PM"}</b>
          </p>
          <p>
            Delivery &amp; Takeaway
            <b>{process.env.DELIVERY_TAKEAWAY_HOURS || "11 AM – 3 AM (next day)"}</b>
          </p>
          <p>
            Friday <b>Closed</b>
          </p>
        </div>
        <a
          className="pill"
          href="https://www.google.com/maps/dir/?api=1&destination=31.723523967781823%2C72.98668548367493"
          target="_blank"
          rel="noopener noreferrer"
        >
          Get directions ↗
        </a>
        <div>
          <Link href="/contact">Contact us →</Link>
        </div>
      </div>
      <iframe
        className="branch-map"
        title="Cheese N Crunch on Google Maps"
        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d285.3051162353468!2d72.98668548367493!3d31.723523967781823!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x39223bd1fe929053%3A0xa5c2f2e0b3c2f358!2sCheese%20%60n%20Crunch!5e1!3m2!1sen!2s!4v1798758331814!5m2!1sen!2s"
        width="600"
        height="450"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </section>
  );
}
