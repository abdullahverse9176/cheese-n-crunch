"use client";
import Loading from "../loading";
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
      <form id="checkout"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            sessionStorage.setItem(
              "preview-order",
              JSON.stringify({
                mode,
                total: payable,
                payment,
                fee,
                discount,
                lines: lines.map(l => [l.qty + " × " + items[l.id][0], l.option].filter(Boolean).join(" · ")),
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
            pattern="(0|\+92)3[0-9]{2} ?[0-9]{7}"
            title="Use 0300 1234567 or +923001234567"
            placeholder="0300 1234567"
          />
        </label>
        {mode === "Delivery" && (
          <label>
            Delivery address
            <input required pattern=".*\S.*" minLength={6} />
          </label>
        )}
        <label>
          Payment method
          <select value={payment} onChange={(e) => setPayment(e.target.value)}>
            <option value="Cash">Cash on {mode.toLowerCase()}</option>
            <option value="Card">Card (preview only)</option>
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
        <form className="promo" onSubmit={(e) => {
          e.preventDefault();
          setPromo(code.trim().toUpperCase() === "CRUNCH10" ? "applied" : "invalid");
        }}>
          <label htmlFor="promo">Try CRUNCH10 for 10% off</label>
          <div>
            <input id="promo" placeholder="Promo code" value={code} onChange={(e) => {
              setCode(e.target.value);
              setPromo("idle");
            }} />
            <button className="pill">Apply</button>
          </div>
          <span role="status">{promo === "invalid" ? "Invalid promo code." : promo === "applied" ? "10% discount applied." : ""}</span>
        </form>
        <div className="bill">Subtotal <b>Rs. {total}</b></div>
        <div className="bill">Delivery fee <b>Rs. {fee}</b></div>
        {discount > 0 && <div className="bill">Discount <b>− Rs. {discount}</b></div>}
        <h3 className="bill" aria-live="polite">Total <span>Rs. {payable}</span></h3>
        <button className="pill" form="checkout">Create demo order →</button>
        {error && <p role="alert">Enable browser storage to preview your order.</p>}
        <br />
        <Link href="/cart">Edit cart →</Link>
      </div>
    </section>
  );
}
