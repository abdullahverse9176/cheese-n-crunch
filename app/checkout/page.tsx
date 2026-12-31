"use client";
import Loading from "../loading";
import Link from "next/link";
import { useRef } from "react";
import { useState } from "react";
import { useBag } from "../store";

export default function Checkout() {
  const { lines, total, ready, items, disabled, areas, cards, clear } =
    useBag();
  const [mode, setMode] = useState("Delivery"),
    [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const last = useRef({ payload: "", request: "" });
  const soldOut = lines.some((l) => disabled.includes(l.id));
  const [payment, setPayment] = useState("Cash");
  const [code, setCode] = useState("");
  const [promo, setPromo] = useState<"idle" | "applied" | "invalid">("idle");
  const fee = mode === "Delivery" ? 99 : 0;
  const discount = promo === "applied" ? Math.round(total * 0.1) : 0;
  const payable = total + fee - discount;
  if (!ready) return <Loading />;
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
    <section className="wrap split checkout">
      <form
        id="checkout"
        onSubmit={async (e) => {
          e.preventDefault();
          if (busy || soldOut) return;
          setBusy(true);
          setError("");
          try {
            const payload = JSON.stringify({
              ...Object.fromEntries(new FormData(e.currentTarget)),
              lines,
              mode,
              payment,
              code: discount ? "CRUNCH10" : "",
              total: payable,
            });
            if (last.current.payload !== payload)
              last.current = { payload, request: crypto.randomUUID() };
            const res = await fetch("/api/orders", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                ...JSON.parse(payload),
                request: last.current.request,
              }),
            });
            const result = await res.json();
            if (!res.ok) {
              setError(result.error);
              setBusy(false);
              return;
            }
            try {
              const history = JSON.parse(
                localStorage.getItem("cnc-orders") || "[]",
              );
              localStorage.setItem(
                "cnc-orders",
                JSON.stringify(
                  [
                    result.id,
                    ...history.filter((x: string) => x !== result.id),
                  ].slice(0, 20),
                ),
              );
              localStorage.setItem("cnc-cart", "[]");
            } catch {}
            clear();
            location.assign(result.url || "/track-order#" + result.id);
          } catch {
            setError("Unable to confirm. Retry with the same details.");
            setBusy(false);
          }
        }}
      >
        <h1>Checkout</h1>
        <p>
          We’ll use your details to process this order. Save your private
          tracking link.
        </p>
        <label>
          Order type
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option>Delivery</option>
            <option>Pickup</option>
          </select>
        </label>
        <label>
          Name
          <input
            required
            pattern=".*\S.*"
            name="name"
            maxLength={80}
            autoComplete="name"
          />
        </label>
        <label>
          Phone
          <input
            type="tel"
            name="phone"
            required
            pattern="(0|\+92)3[0-9]{2} ?[0-9]{7}"
            title="Use 0300 1234567 or +923001234567"
            placeholder="0300 1234567"
          />
        </label>
        {mode === "Delivery" && areas.length > 0 && (
          <label>
            Delivery area
            <select name="area" required defaultValue="">
              <option value="">Select area</option>
              {areas.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        )}
        {mode === "Delivery" && (
          <label>
            Delivery address
            <input
              required
              pattern=".*\S.*"
              minLength={6}
              maxLength={300}
              name="address"
            />
          </label>
        )}
        <label>
          Payment method
          <select value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="Cash">Cash on {mode.toLowerCase()}</option>
            {cards && <option value="Card">Card via Stripe</option>}
          </select>
        </label>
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
        <form
          className="promo"
          onSubmit={(e) => {
            e.preventDefault();
            setPromo(
              code.trim().toUpperCase() === "CRUNCH10" ? "applied" : "invalid",
            );
          }}
        >
          <label htmlFor="promo">Try CRUNCH10 for 10% off</label>
          <div>
            <input
              id="promo"
              placeholder="Promo code"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setPromo("idle");
              }}
            />
            <button className="pill">Apply</button>
          </div>
          <span role="status">
            {promo === "invalid"
              ? "Invalid promo code."
              : promo === "applied"
                ? "10% discount applied."
                : ""}
          </span>
        </form>
        <div className="bill">
          Subtotal <b>Rs. {total}</b>
        </div>
        <div className="bill">
          Delivery fee <b>Rs. {fee}</b>
        </div>
        {discount > 0 && (
          <div className="bill">
            Discount <b>− Rs. {discount}</b>
          </div>
        )}
        <h3 className="bill" aria-live="polite">
          Total <span>Rs. {payable}</span>
        </h3>
        <button className="pill" form="checkout" disabled={busy || soldOut}>
          {busy
            ? "Submitting…"
            : payment === "Card"
              ? "Continue to payment →"
              : "Place order →"}
        </button>
        {(error || soldOut) && (
          <p role="alert">
            {soldOut ? "Remove sold-out items from your cart." : error}
          </p>
        )}
        <br />
        <Link href="/cart">Edit cart →</Link>
      </div>
    </section>
  );
}
