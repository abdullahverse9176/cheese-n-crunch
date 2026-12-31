"use client";
import { useEffect, useState } from "react";
import { type Receipt, stages } from "../ordering";
import { useBag } from "../store";
export default function Track() {
  const { whatsapp } = useBag();
  const [history, setHistory] = useState<string[]>([]),
    [id, setId] = useState(""),
    [order, setOrder] = useState<Receipt & { url?: string }>(),
    [message, setMessage] = useState("Loading…");
  useEffect(() => {
    let saved: string[] = [];
    try {
      const list = JSON.parse(localStorage.getItem("cnc-orders") || "[]");
      if (Array.isArray(list))
        saved = list.filter((x) => typeof x === "string");
    } catch {}
    setHistory(saved);
    function select() {
      const value = location.hash.slice(1) || saved[0] || "";
      setId(value);
      setOrder(undefined);
      setMessage(
        value
          ? "Loading…"
          : "No recent orders on this device. Open your private tracking link.",
      );
    }
    select();
    window.addEventListener("hashchange", select);
    return () => window.removeEventListener("hashchange", select);
  }, []);
  useEffect(() => {
    if (!id) return;
    let active = true,
      timer: ReturnType<typeof setTimeout>;
    async function refresh() {
      try {
        const res = await fetch("/api/orders?id=" + encodeURIComponent(id));
        const result = await res.json();
        if (!active) return;
        if (!res.ok) {
          setMessage(result.error);
          if (res.status === 404) return;
        } else {
          setOrder(result);
          setMessage("");
          if (["Cancelled", "Delivered", "Collected"].includes(result.status))
            return;
        }
      } catch {
        if (active) setMessage("Connection lost. Retrying…");
      }
      if (active) timer = setTimeout(refresh, 10000);
    }
    refresh();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [id]);
  return (
    <section className="wrap menu desk">
      <h1>
        Track <em>order</em>
      </h1>
      {history.length > 0 && (
        <div className="filters">
          {history.map((x) => (
            <button
              key={x}
              aria-pressed={x === id}
              onClick={() => (location.hash = x)}
            >
              #{x.slice(0, 8)}
            </button>
          ))}
        </div>
      )}
      <p role="status">{message}</p>
      {order && (
        <div className="panel">
          <strong>
            #{id.slice(0, 8)} · {order.mode} · {order.created} UTC
          </strong>
          <h3 aria-live="polite">
            {order.payment === "Card" && !order.paid
              ? "Awaiting payment"
              : order.status}
          </h3>
          {order.url && (
            <a className="pill" href={order.url}>
              Finish payment
            </a>
          )}
          {order.status !== "Cancelled" && (
            <progress
              style={{ width: "100%" }}
              max={5}
              value={stages(order.mode).indexOf(order.status) + 1}
            />
          )}
          {order.lines.map((l, i) => (
            <p key={i}>{l}</p>
          ))}
          <p>
            Delivery Rs. {order.fee} · Discount Rs. {order.discount}
          </p>
          <h3>
            Rs. {order.total} · {order.paid ? "Paid online" : order.payment}
          </h3>
          <button
            className="pill"
            onClick={async () => {
              const link = location.origin + "/track-order#" + id;
              try {
                await navigator.clipboard.writeText(link);
                alert("Private link copied.");
              } catch {
                prompt("Save this private link", link);
              }
            }}
          >
            Copy tracking link
          </button>
          {/^[1-9]\d{7,14}$/.test(whatsapp) && (
            <p>
              <a
                href={
                  "https://wa.me/" +
                  whatsapp +
                  "?text=" +
                  encodeURIComponent(
                    [
                      "Order #" + id.slice(0, 8),
                      order.mode,
                      ...order.lines,
                      "Total Rs. " + order.total,
                    ].join("\n"),
                  )
                }
              >
                Share order with restaurant on WhatsApp →
              </a>
            </p>
          )}
        </div>
      )}
    </section>
  );
}
