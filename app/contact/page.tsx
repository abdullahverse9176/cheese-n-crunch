import { phone, whatsapp } from "../restaurant";
import Link from "next/link";
export const metadata = {
  description:
    "Contact Cheese N Crunch and find answers about ordering, pizza options and allergens.",
  title: "Contact | Cheese N Crunch",
};
export default function Contact() {
  const email = process.env.RESTAURANT_EMAIL;
  return (
    <section className="wrap split">
      <div>
        <strong>Contact us</strong>
        <h1>
          Get in <em>touch</em>
        </h1>
        <a className="pill" href={"tel:" + phone.replace(/[^+0-9]/g, "")}>
          Call {phone}
        </a>
        {/^[1-9]\d{7,14}$/.test(whatsapp) && (
          <p>
            <a href={"https://wa.me/" + whatsapp}>Chat on WhatsApp ↗</a>
          </p>
        )}
        {email && (
          <p>
            <a href={"mailto:" + email}>{email}</a>
          </p>
        )}
        <Link href="/locations">Locations & opening hours →</Link>
      </div>
      <div className="panel">
        <h3>Common questions</h3>
        <details>
          <summary>Can I customize my pizza?</summary>
          <p>
            Choose a size, crust and extra toppings in the{" "}
            <Link href="/build-pizza">pizza builder</Link>.
          </p>
        </details>
        <details>
          <summary>Can I place a real order?</summary>
          <p>
            Place your order at checkout and follow its status on Track Order.
          </p>
        </details>
        <details>
          <summary>Where can I find allergen details?</summary>
          <p>
            Our menu descriptions are incomplete for allergies. Confirm
            ingredients and cross-contact risks with the restaurant before
            ordering.
          </p>
        </details>
      </div>
    </section>
  );
}
