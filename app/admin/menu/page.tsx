"use client";
import Link from "next/link";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { useAdmin } from "../shell";
export default function Items() {
  const { menu } = useAdmin();
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("");
  const ids = menu.items
    .flatMap(([name, type], id) =>
      (!category || type === category) &&
      name.toLowerCase().includes(search.toLowerCase().trim())
        ? [id]
        : [],
    )
    .reverse();
  return (
    <>
      <div className="heading">
        <div>
          <h1>Menu items</h1>
          <p>
            {menu.items.length} items · {menu.disabled.length} unavailable
          </p>
        </div>
        <Link className="primary" href="/admin/menu/new">
          <Plus size={18} />
          Add menu item
        </Link>
      </div>
      <div className="box">
        <div className="tools">
          <input
            type="search"
            aria-label="Search menu"
            placeholder="Search menu items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {[...new Set(menu.items.map((i) => i[1]))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        {!ids.length && <p>No matching items.</p>}
        {ids.map((id) => {
          const p = menu.profiles[id],
            sold = menu.disabled.includes(id);
          return (
            <div key={id} className="line item">
              <img src={p.image} alt="" />
              <div>
                <b>{p.name}</b>
                <p>
                  {p.category}
                  {p.hot && " · Hot"}
                  {p.featured && " · Featured"}
                </p>
              </div>
              <b>Rs. {menu.items[id][2]}</b>
              <span className={"badge " + (sold ? "off" : "")}>
                {sold ? "Sold out" : "Available"}
              </span>
              <Link
                className="secondary"
                href={"/admin/menu/" + id}
                aria-label={"Edit " + p.name}
              >
                <Pencil size={15} />
                Edit
              </Link>
            </div>
          );
        })}
      </div>
    </>
  );
}
