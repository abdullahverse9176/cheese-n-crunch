"use client";
import { useState } from "react";
import { stages } from "../../ordering";
import { useAdmin, active } from "../shell";
export default function Orders() {
  const { orders, save, busy } = useAdmin();
  const [search, setSearch] = useState(""),
    [filter, setFilter] = useState("All");
  const visible = orders.filter(
    (o) =>
      (filter === "All" || (filter === "Active") === active(o)) &&
      [o.id, o.name, o.phone, o.status]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  return (
    <>
      <div className="heading">
        <div>
          <h1>Orders</h1>
          <p>Updates automatically every 15 seconds.</p>
        </div>
      </div>
      <div className="tools">
        <input
          aria-label="Search orders"
          type="search"
          value={search}
          placeholder="Order, name, phone or status…"
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Order filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option>All</option>
          <option>Active</option>
          <option>Closed</option>
        </select>
      </div>
      <div className="stack">
        {!visible.length && <div className="box">No orders to show.</div>}
        {visible.map((o) => {
          const flow = stages(o.mode),
            next = flow[flow.indexOf(o.status) + 1];
          return (
            <div key={o.id} className="box">
              <div className="between">
                <h2>
                  #{o.id.slice(0, 8)} · {o.mode}
                </h2>
                <span className="badge">{o.status}</span>
              </div>
              <p>
                {o.created} UTC · {o.name} ·{" "}
                <a href={"tel:" + o.phone}>{o.phone}</a> {o.address}
              </p>
              {o.lines.map((line, i) => (
                <div key={i}>{line}</div>
              ))}
              <div className="line">
                <b>
                  Rs. {o.total} · {o.paid ? "Paid" : "Cash"}
                </b>
                {active(o) && (
                  <>
                    {!o.paid && (
                      <button
                        disabled={busy}
                        onClick={() =>
                          confirm("Cancel this order?") &&
                          save({
                            action: "order",
                            id: o.id,
                            status: "Cancelled",
                          })
                        }
                      >
                        Cancel order
                      </button>
                    )}
                    <button
                      disabled={busy}
                      className="primary"
                      onClick={() =>
                        save({ action: "order", id: o.id, status: next })
                      }
                    >
                      {next} →
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
