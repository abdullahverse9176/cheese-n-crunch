import Link from "next/link";
export const metadata = {
  description:
    "Contact Cheese N Crunch and find answers about ordering, pizza options and allergens.",
  title: "Contact | Cheese N Crunch",
};
export default function Contact() {
  const phone = process.env.RESTAURANT_PHONE,
    email = process.env.RESTAURANT_EMAIL;
  return (
    <section className="wrap split">
      <div>
        <strong>Contact us</strong>
        <h1>
          Get in <em>touch</em>
        </h1>
        {phone && (
          <a className="pill" href={"tel:" + phone}>
            Call {phone}
          </a>
        )}
        {email && (
          <p>
            <a href={"mailto:" + email}>{email}</a>
          </p>
        )}
        {!phone && !email && (
          <p>Our phone and email details will be available soon.</p>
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
