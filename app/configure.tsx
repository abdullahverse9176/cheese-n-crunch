"use client";
import { Favorite } from "./browse";
import Link from "next/link";
import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Food } from "./food";
import { comboFor } from "./catalog";
import { useBag } from "./store";
import { sizes, toppings, costs, upgrades } from "./ordering";
export default function Configure({
  id,
  builder = false,
}: {
  id: number;
  builder?: boolean;
}) {
  const { add, items, disabled } = useBag();
  const [qty, setQty] = useState(1),
    [size, setSize] = useState(0),
    [extras, setExtras] = useState<number[]>([]),
    [crust, setCrust] = useState("Classic");
  const [name, type, price, desc] = items[id];
  const pizza = id === 1;
  const extra = upgrades[size] + extras.reduce((s, i) => s + costs[i], 0);
  const option = pizza
    ? [sizes[size], crust, ...extras.map((i) => toppings[i])].join(" · ")
    : "";
  return (
    <section className="wrap split">
      <div className="photo">
        <Food id={id} />
        {type === "Deals" && <Food id={comboFor(id).parts[1]} />}
      </div>
      <div>
        <Link href={type === "Deals" ? "/deals" : "/menu"}>
          ← Back to {type === "Deals" ? "deals" : "menu"}
        </Link>
        <Favorite id={id} />
        <h1>{builder ? "Build your pizza" : name}</h1>
        <p>
          {builder
            ? "Start with Chicken Fajita and pick your size, crust and extras."
            : desc}
        </p>
        {pizza && (
          <>
            <label>
              Size
              <select value={size} onChange={(e) => setSize(+e.target.value)}>
                {sizes.map((s, i) => (
                  <option value={i} key={s}>
                    {s} · Rs. {price + [0, 350, 650][i]}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Crust
              <select value={crust} onChange={(e) => setCrust(e.target.value)}>
                <option>Classic</option>
                <option>Thin & crispy</option>
              </select>
            </label>
            {toppings.map((t, i) => (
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
                {t} <span>+ Rs. {costs[i]}</span>
              </label>
            ))}
          </>
        )}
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
