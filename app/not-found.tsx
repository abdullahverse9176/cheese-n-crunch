import Link from "next/link";
import { Food } from "./catalog";

export default function NotFound() {
  return (
    <section className="wrap split">
      <div>
        <strong>Error 404</strong>
        <h1>Lost your <em>fries?</em></h1>
        <p>We couldn’t find this page. Take a look at the menu to find your next bite.</p>
        <Link className="pill" href="/menu">Back to menu →</Link>
      </div>
      <div className="photo"><Food id={2} /></div>
    </section>
  );
}
