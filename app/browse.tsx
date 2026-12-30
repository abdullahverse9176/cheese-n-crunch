"use client";
import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Food, items, product, comboIds, comboFor, savings } from "./catalog";
import { useBag } from "./store";
export function Browse({ search = false }) {
  const [filter, setFilter] = useState("All"),
    [q, setQ] = useState("");
  const { add } = useBag();
  const matches = (id: number) =>
    items[id].join(" ").toLowerCase().includes(q.trim().toLowerCase());
  return (
    <>
      {search && (
        <input
          className="search"
          type="search"
          placeholder="Search dishes or ingredients"
          aria-label="Search menu"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      <div className="filters">
        {["All", ...items.slice(0, 5).map((a) => a[1])].map((t) => (
          <button
            aria-pressed={filter === t}
            key={t}
            onClick={() => setFilter(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="grid">
        {items.map(([name, type, price, desc], i) =>
          type !== "Deals" &&
          matches(i) &&
          (filter === "All" || filter === type) ? (
            <article key={name}>
              <Link href={product(i)}>
                <Food id={i} />
                <h3>{name}</h3>
              </Link>
              <p>{desc}</p>
              <div>
                Rs. {price}
                <button
                  aria-label={"Add " + name}
                  onClick={() => {
                    add(i);
                  }}
                >
                  <Plus />
                </button>
              </div>
            </article>
          ) : null,
        )}
      </div>
      {!items.some(
        (item, i) =>
          item[1] !== "Deals" &&
          matches(i) &&
          (filter === "All" || filter === item[1]),
      ) && (
        <button
          className="pill"
          onClick={() => {
            setFilter("All");
            setQ("");
          }}
        >
          No matches · Reset search
        </button>
      )}
    </>
  );
}
export function Deal() {
  const { add } = useBag();
  return (
    <section id="deals">
      <div>
        <strong>Combo Deal · Save Rs. {savings(5)}</strong>
        <Link href={product(5)}>
          <h2>Crunch Combo</h2>
        </Link>
        <p>{items[5][3]}</p>
        <button
          className="pill"
          onClick={() => {
            add(5);
          }}
        >
          Add for Rs. {items[5][2]} <Plus />
        </button>
      </div>
      <aside>
        <Food id={5} />
        <Food id={2} />
      </aside>
    </section>
  );
}

export function MoreDeals() {
  const { add } = useBag();
  return (
    <div className="grid combo-grid">
      {comboIds.slice(1).map((id) => {
        const [name, , price, description] = items[id];
        return (
          <article key={name}>
            <strong>Save Rs. {savings(id)}</strong>
            <Link href={product(id)}>
              <span className="combo-photo">
                {comboFor(id).parts.map((part) => <Food key={part} id={part} />)}
              </span>
              <h3>{name}</h3>
            </Link>
            <p>{description}</p>
            <div>
              Rs. {price}
              <button aria-label={"Add " + name} onClick={() => add(id)}>
                <Plus />
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
