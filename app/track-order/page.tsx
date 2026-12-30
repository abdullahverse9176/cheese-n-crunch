"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
export default function Track() {
  const [order, setOrder] = useState<{
    mode: string;
    total: number;
    id: string;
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
