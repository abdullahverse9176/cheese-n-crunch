"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useBag } from "../store";
import { items } from "../catalog";
export default function Checkout() {
  const { lines, total, ready } = useBag();
  const [mode, setMode] = useState("Delivery"),
    [error, setError] = useState(false);
  const router = useRouter();
  if (!ready) return null;
  if (!total)
    return (
      <section className="wrap menu">
        <h2>Your cart is empty</h2>
        <Link className="pill" href="/menu">
          Browse menu
        </Link>
      </section>
    );
  return (
    <section className="wrap split">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          try {
            sessionStorage.setItem(
              "preview-order",
              JSON.stringify({
                mode,
                total,
                id: "CNC-" + Date.now().toString().slice(-6),
              }),
            );
            router.push("/track-order");
          } catch {
            setError(true);
          }
        }}
      >
        <h1>Checkout</h1>
        <p>Demo only. Use sample details. No payment or order will be sent.</p>
        <label>
          Order type
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option>Delivery</option>
            <option>Pickup</option>
          </select>
        </label>
        <label>
          Name
          <input required pattern=".*\S.*" autoComplete="off" />
        </label>
        <label>
          Phone
          <input
            type="tel"
            required
            pattern="[0-9 ]{10,15}"
            placeholder="0300 1234567"
          />
        </label>
        {mode === "Delivery" && (
          <label>
            Delivery address
            <input required pattern=".*\S.*" minLength={6} />
          </label>
        )}
        <button className="pill">Create demo order →</button>
        {error && (
          <p role="alert">Enable browser storage to preview your order.</p>
        )}
      </form>
      <div className="panel">
        <h3>Order summary</h3>
        {lines.map((l) => (
          <div className="row" key={l.id + l.option}>
            <div>
              {l.qty} × {items[l.id][0]}
              <small>{l.option}</small>
            </div>
            Rs. {(items[l.id][2] + l.extra) * l.qty}
          </div>
        ))}
        <h3>Subtotal Rs. {total}</h3>
        <Link href="/cart">Edit cart →</Link>
      </div>
    </section>
  );
}
