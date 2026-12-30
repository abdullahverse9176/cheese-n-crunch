"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, ArrowRight, Minus, Plus, X, Menu } from "lucide-react";
import { items, Food } from "./catalog";
const routes = ["/", "/menu", "/deals", "/about", "/contact"];
function Logo() {
  return (
    <a className="logo" href="/">
      Cheese <span>N</span>
      <br />
      Crunch
    </a>
  );
}

type Line = { id: number; qty: number; option: string; extra: number };
type Bag = {
  lines: Line[];
  total: number;
  ready: boolean;
  change: (id: number, n: number, option?: string, extra?: number) => void;
  add: (id: number, n?: number, option?: string, extra?: number) => void;
};
const Context = createContext<Bag | null>(null);
export function useBag() {
  return useContext(Context)!;
}
export function Lines() {
  const { lines, change } = useBag();
  return lines.length ? (
    <>
      {lines.map(({ id, qty, option, extra }) => {
        const [name, , price] = items[id];
        return (
          <div className="row" key={id + option}>
            <Food id={id} />
            <div>
              {name}
              <small>{option}</small>Rs. {(price + extra) * qty}
            </div>
            <button
              aria-label={"Remove one " + name}
              onClick={() => change(id, -1, option, extra)}
            >
              <Minus />
            </button>
            {qty}
            <button
              aria-label={"Add one " + name}
              onClick={() => change(id, 1, option, extra)}
            >
              <Plus />
            </button>
          </div>
        );
      })}
    </>
  ) : (
    <p>Your cart is empty.</p>
  );
}
export default function Store({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false),
    [lines, setLines] = useState<Line[]>([]),
    [ready, setReady] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    drawer.current?.close();
    setOpen(false);
  }, [path]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cnc-cart") || "null");
      if (Array.isArray(saved))
        setLines(
          saved.filter(
            (l) =>
              items[l.id] &&
              Number.isInteger(l.qty) &&
              l.qty > 0 &&
              Number.isFinite(l.extra) &&
              typeof l.option === "string",
          ),
        );
      else {
        const old = JSON.parse(localStorage.getItem("bag") || "{}");
        setLines(
          items.flatMap((_, id) =>
            old[id] > 0 ? [{ id, qty: old[id], extra: 0, option: "" }] : [],
          ),
        );
      }
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("cnc-cart", JSON.stringify(lines));
      } catch {}
  }, [lines, ready]);
  function change(id: number, n: number, option = "", extra = 0) {
    setLines((prev) => {
      const found = prev.find((l) => l.id === id && l.option === option);
      return found
        ? prev
            .map((l) => (l === found ? { ...l, qty: l.qty + n } : l))
            .filter((l) => l.qty > 0)
        : [...prev, { id, qty: n, option, extra }];
    });
  }
  function add(id: number, n = 1, option = "", extra = 0) {
    change(id, n, option, extra);
    drawer.current?.showModal();
  }
  const count = lines.reduce((a, l) => a + l.qty, 0);
  const total = lines.reduce(
    (a, l) => a + l.qty * (items[l.id][2] + l.extra),
    0,
  );
  return (
    <Context.Provider value={{ lines, total, change, add, ready }}>
      <header>
        <div className="wrap bar">
          <Logo />
          <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
            {["Home", "Menu", "Deals", "About Us", "Contact"].map((t, i) => (
              <Link
                key={t}
                href={routes[i]}
                aria-current={
                  (i === 0 ? path === "/" : path.startsWith(routes[i]))
                    ? "page"
                    : undefined
                }
              >
                {t}
              </Link>
            ))}
          </nav>
          <div className="actions">
            <button
              className="bag"
              aria-label={"Cart, " + count + " items"}
              onClick={() => drawer.current?.showModal()}
            >
              <ShoppingBag />
              <b>{count}</b>
            </button>
            <Link className="pill" href="/menu">
              Order Now <ArrowRight size={19} />
            </Link>
            <button
              className="toggle"
              aria-label="Toggle navigation"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main>{children}</main>
      <footer>
        <Logo />
        <div>
          {[
            "Menu",
            "Build pizza",
            "Deals",
            "About us",
            "Contact",
            "Locations",
            "Cart",
            "Track order",
          ].map((name, i) => (
            <Link
              key={name}
              href={
                [
                  "/menu",
                  "/build-pizza",
                  "/deals",
                  "/about",
                  "/contact",
                  "/locations",
                  "/cart",
                  "/track-order",
                ][i]
              }
            >
              {name}
            </Link>
          ))}
        </div>
        © Cheese N Crunch
      </footer>
      <dialog
        ref={drawer}
        aria-label="Your cart"
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
      >
        <div>
          <button
            style={{ float: "right" }}
            aria-label="Close cart"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          <h3>Your cart ({count})</h3>
          <Lines />
          {count > 0 && (
            <>
              <h3>Total Rs. {total}</h3>
              <Link
                className="pill"
                href="/cart"
                onClick={() => drawer.current?.close()}
              >
                View cart <ArrowRight />
              </Link>
            </>
          )}
          <Link href="/menu" onClick={() => drawer.current?.close()}>
            Browse menu
          </Link>
        </div>
      </dialog>
    </Context.Provider>
  );
}
