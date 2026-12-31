"use client";
import { Favorite } from "./browse";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Food } from "./food";
import { comboFor } from "./catalog";
import { useBag } from "./store";

export default function Configure({
  id,
  builder = false,
}: {
  id: number;
  builder?: boolean;
}) {
  const { add, items, disabled, profiles } = useBag();
  const [qty, setQty] = useState(1),
    [size, setSize] = useState(0),
    [extras, setExtras] = useState<number[]>([]),
    [crust, setCrust] = useState("Classic");
  const [name, type, price, desc] = items[id];
  const pizza = id === 1;
  const { variants, addons } = profiles[id];
  const extra =
    (variants[size]?.extra ?? 0) +
    extras.reduce((sum, i) => sum + addons[i].extra, 0);
  const option = [
    variants[size]?.name,
    pizza ? crust : null,
    ...extras.map((i) => addons[i].name),
  ]
    .filter(Boolean)
    .join(" · ");
  return (
    <section className="wrap split">
      <div className="photo">
        <Food id={id} />
        {comboFor(id) && <Food id={comboFor(id).parts[1]} />}
      </div>
      <div>
        <Link href={type === "Deals" ? "/deals" : "/menu"}>
          ← Back to {type === "Deals" ? "deals" : "menu"}
        </Link>
        <Favorite id={id} />
        <h1>{builder ? "Build your pizza" : name}</h1>
        <p>
          {builder
            ? "Start with " + name + " and pick your size, crust and extras."
            : desc}
        </p>
        {variants.length > 0 && (
          <label>
            Size
            <select value={size} onChange={(e) => setSize(+e.target.value)}>
              {variants.map(({ name: s, extra }, i) => (
                <option value={i} key={s}>
                  {s} · Rs. {price + extra}
                </option>
              ))}
            </select>
          </label>
        )}
        {pizza && (
          <label>
            Crust
            <select value={crust} onChange={(e) => setCrust(e.target.value)}>
              <option>Classic</option>
              <option>Thin & crispy</option>
            </select>
          </label>
        )}
        {addons.map(({ name: t, extra }, i) => (
          <label className="choice" key={t}>
            <input
              type="checkbox"
              checked={extras.includes(i)}
              onChange={(e) =>
                setExtras(
                  e.target.checked
                    ? [...extras, i].sort()
                    : extras.filter((x) => x !== i),
                )
              }
            />
            {t} <span>+ Rs. {extra}</span>
          </label>
        ))}

        <div className="buy">
          <button
            disabled={qty === 1}
            aria-label="Decrease quantity"
            onClick={() => setQty(qty - 1)}
          >
            <Minus />
          </button>
          {qty}
          <button
            disabled={qty >= 99}
            aria-label="Increase quantity"
            onClick={() => setQty(qty + 1)}
          >
            <Plus />
          </button>
          <button
            disabled={disabled.includes(id)}
            className="pill"
            onClick={() => add(id, qty, option, extra)}
          >
            {disabled.includes(id) ? "Sold out" : "Add to cart"} · Rs.{" "}
            {(price + extra) * qty}
          </button>
        </div>
        {type === "Burgers" && <Link href="/deals">Make it a combo →</Link>}
      </div>
    </section>
  );
}
