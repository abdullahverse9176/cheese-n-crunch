"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
export default function Track() {
  const [order, setOrder] = useState<{
    mode: string;
    total: number;
    id: string;
    payment?: string;
    lines?: string[];
    fee?: number;
    discount?: number;
  } | null>(null);
  useEffect(() => {
    try {
      setOrder(JSON.parse(sessionStorage.getItem("preview-order") || "null"));
    } catch {}
  }, []);
  return (
    <section className="wrap menu">
      <h1>
        Track <em>order</em>
      </h1>
      <div className="panel status">
        {order ? (
          <>
            <strong>Demo · {order.id}</strong>
            <h3>
              {order.mode} · Rs. {order.total}
            </h3>
            {order.lines && (
              <details open>
                <summary>Order summary</summary>
                {order.lines.map((line) => <p key={line}>{line}</p>)}
                <p>{order.payment} · Delivery Rs. {order.fee} · Discount Rs. {order.discount}</p>
              </details>
            )}
            <ol>
              <li>Preview created</li>
              <li>Preparing</li>
              <li>
                {order.mode === "Pickup"
                  ? "Ready for pickup"
                  : "Out for delivery"}
              </li>
              <li>Completed</li>
            </ol>
            <p>
              Only a preview. The restaurant hasn’t received an order. Your cart
              is saved.
            </p>
          </>
        ) : (
          <p>
            No demo order in this tab. Create one at checkout to preview the
            order stages.
          </p>
        )}
        <Link href="/cart">View cart →</Link>
      </div>
    </section>
  );
}
