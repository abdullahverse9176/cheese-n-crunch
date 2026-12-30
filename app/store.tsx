"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShoppingBag, ArrowRight, Minus, Plus, X, Menu, MessageCircle } from "lucide-react";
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
  favorites: number[];
  toggleFavorite: (id: number) => void;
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
export default function Store({ children, whatsapp }: { children: React.ReactNode; whatsapp?: string }) {
  const [chatOpen, setChatOpen] = useState(false);
  const number = whatsapp?.replace(/[+ ()-]/g, "");
  const [favorites, setFavorites] = useState<number[]>([]);
  function toggleFavorite(id: number) {
    setFavorites((prev) => prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]);
  }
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
    try {
      const ids = JSON.parse(localStorage.getItem("cnc-favorites") || "[]");
      if (Array.isArray(ids)) setFavorites(ids.filter((id) => Number.isInteger(id) && items[id]));
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem("cnc-favorites", JSON.stringify(favorites));
        localStorage.setItem("cnc-cart", JSON.stringify(lines));
      } catch {}
  }, [lines, ready, favorites]);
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
    <Context.Provider value={{ favorites, toggleFavorite, lines, total, change, add, ready }}>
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
          <strong>Order</strong>
          <Link href="/menu">Menu</Link>
          <Link href="/build-pizza">Build pizza</Link>
          <Link href="/deals">Deals</Link>
        </div>
        <div>
          <strong>Visit us</strong>
          <Link href="/about">About us</Link>
          <Link href="/locations">Locations & hours</Link>
          <Link href="/contact">Contact & FAQs</Link>
        </div>
        <div>
          <strong>Your order</strong>
          <Link href="/cart">Cart ({count})</Link>
          <Link href="/track-order">Track order</Link>
          <Link href="/reviews">Customer reviews</Link>
        </div>
        <small>© Cheese N Crunch · Demo ordering</small>
      </footer>
      <div className="floating-actions">
        {count > 0 && !["/cart", "/checkout", "/track-order"].includes(path) && (
          <Link href="/cart" className="pill mobile-cart">
            <ShoppingBag size={19} /> View cart ({count}) <b>Rs. {total}</b>
          </Link>
        )}
        {number && /^[1-9]\d{7,14}$/.test(number) ? (
          <a className="chat-link" href={`https://wa.me/${number}`} aria-label="Chat on WhatsApp" title="WhatsApp">
            <MessageCircle />
          </a>
        ) : (
          <>
            {chatOpen && (
              <div className="chat-preview" role="status">
                <strong>WhatsApp demo</strong>
                <h3>+92 300 0000000</h3>
                Messages are disabled for this sample number.
              </div>
            )}
            <button className="chat-link" aria-label="WhatsApp demo" title="WhatsApp demo"
              aria-expanded={chatOpen} onClick={() => setChatOpen(!chatOpen)}>
              {chatOpen ? <X /> : <MessageCircle />}
            </button>
          </>
        )}
      </div>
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
