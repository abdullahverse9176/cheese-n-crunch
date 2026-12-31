"use client";
import Loading from "../loading";
import Link from "next/link";
import { useState } from "react";
import { Lines, useBag } from "../store";
import { items } from "../catalog";
export default function Cart() {
  const { lines, total, ready } = useBag();
  const [copied, setCopied] = useState("");
  if (!ready) return <Loading />;
  if (!lines.length)
    return (
      <section className="wrap menu">
        <h1>
          Your <em>cart</em>
        </h1>
        <div className="empty">
          <h3>Your cart is empty</h3>
          <p>Choose a dish or build your own pizza to get started.</p>
          <Link className="pill" href="/menu">
            Browse menu →
          </Link>
        </div>
      </section>
    );
  const summary =
    lines
      .map((l) =>
        [l.qty + " × " + items[l.id][0], l.option].filter(Boolean).join(" · "),
      )
      .join("\n") +
    "\nTotal Rs. " +
    total;
  async function copy() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(summary);
    } catch {
      window.prompt("Copy your order", summary);
    }
  }
  return (
    <section className="wrap split">
      <div>
        <h1>
          Your <em>cart</em>
        </h1>
        <Lines />
        <Link href="/menu">← Browse menu</Link>
      </div>
      <div className="panel">
        <strong>Order summary</strong>
        <h3>Subtotal Rs. {total}</h3>
        {total > 0 && (
          <>
            <p>Review delivery or pickup at checkout.</p>
            <Link className="pill" href="/checkout">
              Checkout →
            </Link>
            <button onClick={copy}>
              {copied === summary ? "Copied" : "Copy order"}
            </button>
          </>
        )}
      </div>
    </section>
  );
}
