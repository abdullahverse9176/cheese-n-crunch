"use client";
import Link from "next/link";
import { useState } from "react";
import { bestSellers } from "./highlights";
import { Heart, Plus } from "lucide-react";
import { Food, items, product, comboIds, comboFor, savings } from "./catalog";
import { useBag } from "./store";
export function Favorite({ id }: { id: number }) {
  const { favorites, toggleFavorite } = useBag();
  const saved = favorites.includes(id);
  return (
    <button className="favorite" aria-pressed={saved} aria-label={"Save " + items[id][0]}
      onClick={() => toggleFavorite(id)}>
      <Heart size={21} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

const featured = bestSellers.length ? "Best Sellers" : "Our Picks";
const picks = bestSellers.length ? bestSellers : [0, 1, 2];

export function Browse({ search = false }) {
  const [filter, setFilter] = useState(search ? "All" : featured),
    [q, setQ] = useState("");
  const { add, favorites } = useBag();
  const visible = items.flatMap((item, id) => {
    const selected = filter === "Wishlist" ? favorites.includes(id)
      : filter === featured ? picks.includes(id)
      : item[1] !== "Deals" && (filter === "All" || filter === item[1]);
    return selected && item.join(" ").toLowerCase().includes(q.trim().toLowerCase()) ? [id] : [];
  });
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
        {[featured, "All", ...items.slice(0, 5).map((a) => a[1]), "Wishlist"].map((t) => (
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
        {visible.map((i) => {
          const [name, , price, desc] = items[i];
          return (
            <article key={name}>
              <Favorite id={i} />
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
          );
        })}
      </div>
      {!visible.length && (
        <button
          className="pill"
          onClick={() => {
            setFilter("All");
            setQ("");
          }}
        >
          {filter === "Wishlist" && !favorites.length ? "Your wishlist is empty · Browse menu" : "No matches · Reset search"}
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
            <Favorite id={id} />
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
