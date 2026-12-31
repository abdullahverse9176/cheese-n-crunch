"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ChevronLeft, ChevronRight, Heart, Plus } from "lucide-react";
import { Food } from "./food";
import { product, comboFor, savings } from "./catalog";
import { useBag } from "./store";
export function Favorite({ id }: { id: number }) {
  const { items, favorites, toggleFavorite } = useBag();
  const saved = favorites.includes(id);
  return (
    <button
      className="favorite"
      aria-pressed={saved}
      aria-label={"Save " + items[id][0]}
      onClick={() => toggleFavorite(id)}
    >
      <Heart size={21} fill={saved ? "currentColor" : "none"} />
    </button>
  );
}

const featured = "Our Picks";
function ProductCard({ id }: { id: number }) {
  const { items, add, profiles } = useBag();
  const [name, , price, description] = items[id];
  const combo = comboFor(id);
  const saved = combo ? savings(id, items) : 0;
  return (
    <article>
      <Favorite id={id} />
      {combo && <strong>{saved > 0 ? "Save Rs. " + saved : "Combo"}</strong>}
      <Link href={product(id)}>
        {combo ? (
          <span className="combo-photo">
            {combo.parts.map((part) => (
              <Food key={part} id={part} />
            ))}
          </span>
        ) : (
          <Food id={id} />
        )}
        <h3>{name}</h3>
        {profiles[id].hot && <span className="hot-tag">🌶 Hot</span>}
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
}
function CategoryRow({ children }: { children: ReactNode }) {
  const row = useRef<HTMLDivElement>(null);
  const [canBack, setBack] = useState(false);
  const [canNext, setNext] = useState(false);

  useEffect(() => {
    const el = row.current!;
    function update() {
      setBack(el.scrollLeft > 1);
      setNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    for (const button of el.children) observer.observe(button);
    el.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, []);

  function move(direction: number) {
    const el = row.current!;
    el.scrollBy({ left: direction * el.clientWidth * 0.65 });
  }

  return (
    <div className="category-row">
      {canBack && (
        <button
          className="category-arrow back"
          aria-label="Previous categories"
          onClick={() => move(-1)}
        >
          <ChevronLeft />
        </button>
      )}
      <div
        ref={row}
        className="filters"
        role="group"
        aria-label="Menu categories"
      >
        {children}
      </div>
      {canNext && (
        <button
          className="category-arrow next"
          aria-label="More categories"
          onClick={() => move(1)}
        >
          <ChevronRight />
        </button>
      )}
    </div>
  );
}

export function Browse({ search = false }) {
  const [filter, setFilter] = useState(search ? "All" : featured),
    [q, setQ] = useState("");
  const { items, disabled, favorites, profiles } = useBag();
  const visible = items.flatMap((item, id) => {
    const selected =
      filter === "Wishlist"
        ? favorites.includes(id)
        : filter === featured
          ? profiles[id].featured
          : item[1] !== "Deals" && (filter === "All" || filter === item[1]);
    return !disabled.includes(id) &&
      selected &&
      item.join(" ").toLowerCase().includes(q.trim().toLowerCase())
      ? [id]
      : [];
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
      <CategoryRow>
        {[
          featured,
          "All",
          ...new Set(items.filter((a) => a[1] !== "Deals").map((a) => a[1])),
          "Wishlist",
        ].map((t) => (
          <button
            aria-pressed={filter === t}
            key={t}
            onClick={() => setFilter(t)}
          >
            {t}
          </button>
        ))}
      </CategoryRow>
      <div className="grid">
        {visible.map((id) => (
          <ProductCard key={id} id={id} />
        ))}
      </div>
      {!visible.length && (
        <div className="empty" role="status">
          <h3>
            {filter === "Wishlist" && !favorites.length
              ? "Your wishlist is empty"
              : q
                ? "No matches found"
                : "Nothing available here"}
          </h3>
          <p>
            {filter === "Wishlist" && !favorites.length
              ? "Tap the heart on any dish to save it here."
              : q
                ? "Try another ingredient or clear your search."
                : "Please check back later."}
          </p>
          {(filter !== "All" || q) && (
            <button
              className="pill"
              onClick={() => {
                setFilter("All");
                setQ("");
              }}
            >
              Show all dishes
            </button>
          )}
        </div>
      )}
    </>
  );
}
export function Deal() {
  const { add, items, disabled } = useBag();
  if (disabled.includes(5)) return null;
  return (
    <section id="deals">
      <div>
        <strong>
          Combo Deal{" "}
          {savings(5, items) > 0 && "· Save Rs. " + savings(5, items)}
        </strong>
        <Link href={product(5)}>
          <h2>{items[5][0]}</h2>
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
  const { disabled, items } = useBag();
  const comboIds = items.flatMap((x, id) => (x[1] === "Deals" ? [id] : []));
  if (comboIds.every((id) => disabled.includes(id)))
    return (
      <p role="status" className="empty">
        All combos are sold out.{" "}
        <Link className="story-link" href="/menu">
          Browse the menu →
        </Link>
      </p>
    );
  return (
    <div className="grid combo-grid">
      {comboIds
        .filter((id) => id !== 5)
        .filter((id) => !disabled.includes(id))
        .map((id) => (
          <ProductCard key={id} id={id} />
        ))}
    </div>
  );
}
