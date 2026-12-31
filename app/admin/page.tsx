"use client";
import { useEffect, useState } from "react";
import { items } from "../catalog";
import { stages, type Ticket, type Review } from "../ordering";
type Dashboard = {
  orders: Ticket[];
  reviews: (Review & { approved: number })[];
  products: {
    id: number;
    price: number;
    description: string;
    available: number;
  }[];
  report: { completed: number; sales: number; customers: number };
};
export default function Admin() {
  const [key, setKey] = useState(""),
    [data, setData] = useState<Dashboard | null>(null),
    [message, setMessage] = useState(""),
    [tab, setTab] = useState("Orders"),
    [search, setSearch] = useState("");
  async function load(secret: string, change?: object) {
    try {
      const res = await fetch("/api/admin", {
        method: change ? "POST" : "GET",
        headers: {
          Authorization: "Bearer " + secret,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(change),
      });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      setKey(secret);
      setData(result);
      setMessage(change ? "Saved." : "");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Unable to load dashboard",
      );
    }
  }
  useEffect(() => {
    if (key) {
      const timer = setInterval(() => load(key), 15000);
      return () => clearInterval(timer);
    }
  }, [key]);
  return (
    <section className="wrap menu desk">
      <h1>
        Kitchen <em>dashboard</em>
      </h1>
      <p role="status">{message}</p>
      {!data ? (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            load(String(new FormData(e.currentTarget).get("key")));
          }}
        >
          <label>
            Admin key
            <input type="password" required name="key" />
          </label>
          <button className="pill">Sign in</button>
        </form>
      ) : (
        <>
          <button
            style={{ float: "right" }}
            onClick={() => {
              setData(null);
              setKey("");
              location.reload();
            }}
          >
            Sign out
          </button>
          <p>
            {data.report.completed} completed · Rs. {data.report.sales} sales ·{" "}
            {data.report.customers} customers
          </p>
          <div className="filters">
            {["Orders", "Menu", "Reviews"].map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>
          {tab === "Orders" && (
            <>
              <input
                className="search"
                placeholder="Search by order, customer, phone or status"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {!data.orders.length && (
                <p>Waiting for orders. Refreshes every 15 seconds.</p>
              )}
              {data.orders
                .filter((o) =>
                  [o.id, o.name, o.phone, o.status]
                    .join(" ")
                    .toLowerCase()
                    .includes(search.toLowerCase()),
                )
                .map((o) => {
                  const flow = stages(o.mode),
                    next = flow[flow.indexOf(o.status) + 1];
                  return (
                    <div className="panel" key={o.id}>
                      <strong>
                        {o.status} · {o.mode} · #{o.id.slice(0, 8)}
                      </strong>
                      <p>
                        {o.created} UTC · {o.name} ·{" "}
                        <a href={"tel:" + o.phone}>{o.phone}</a> {o.address}
                      </p>
                      {o.lines.map((l, i) => (
                        <div key={i}>{l}</div>
                      ))}
                      <h3>
                        Rs. {o.total} · {o.paid ? "Paid online" : "Cash"}
                      </h3>
                      {next && o.status !== "Cancelled" && (
                        <>
                          <button
                            className="pill"
                            onClick={() =>
                              load(key, {
                                action: "order",
                                id: o.id,
                                status: next,
                              })
                            }
                          >
                            {next} →
                          </button>
                          {!o.paid && (
                            <button
                              onClick={() =>
                                confirm("Cancel this order?") &&
                                load(key, {
                                  action: "order",
                                  id: o.id,
                                  status: "Cancelled",
                                })
                              }
                            >
                              Cancel order
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  );
                })}
            </>
          )}
          {tab === "Menu" &&
            data.products.map((p) => (
              <form
                className="panel"
                key={JSON.stringify(p)}
                onSubmit={(e) => {
                  e.preventDefault();
                  const f = new FormData(e.currentTarget);
                  load(key, {
                    action: "product",
                    id: p.id,
                    price: Number(f.get("price")),
                    available: f.has("available"),
                    description: f.get("description"),
                  });
                }}
              >
                <h3>{items[p.id][0]}</h3>
                <label>
                  Price (Rs.)
                  <input
                    type="number"
                    min="1"
                    max="100000"
                    required
                    name="price"
                    defaultValue={p.price}
                  />
                </label>
                <label>
                  Description
                  <textarea
                    required
                    name="description"
                    maxLength={500}
                    defaultValue={p.description}
                  />
                </label>
                <label className="choice">
                  <input
                    type="checkbox"
                    name="available"
                    defaultChecked={!!p.available}
                  />
                  Available
                </label>
                <button className="pill">Save changes</button>
              </form>
            ))}
          {tab === "Reviews" &&
            (!data.reviews.length ? (
              <p>No reviews yet.</p>
            ) : (
              data.reviews.map((r) => (
                <div className="panel" key={r.id}>
                  <strong>
                    {r.name} · {r.stars}/5
                  </strong>
                  <p>{r.quote}</p>
                  {r.approved ? (
                    "Published"
                  ) : (
                    <button
                      className="pill"
                      onClick={() => load(key, { action: "approve", id: r.id })}
                    >
                      Publish
                    </button>
                  )}{" "}
                  <button
                    onClick={() =>
                      confirm("Delete this review?") &&
                      load(key, { action: "delete", id: r.id })
                    }
                  >
                    Delete
                  </button>
                </div>
              ))
            ))}
        </>
      )}
    </section>
  );
}
