"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarClock,
  LayoutDashboard,
  ClipboardList,
  UtensilsCrossed,
  PlusCircle,
  MessageSquare,
  ArrowUpRight,
  LogOut,
  Menu,
  X,
  LockKeyhole,
  ChefHat,
} from "lucide-react";
import type { Menu as Catalog, Ticket, Review } from "../ordering";
import type { UpcomingDeal } from "../upcoming";
type Data = {
  upcoming: UpcomingDeal[];
  menu: Catalog;
  products: { id: number; available: number }[];
  orders: Ticket[];
  reviews: (Review & { approved: number })[];
  report: { sales: number; completed: number; customers: number };
};
type Admin = Data & {
  save: (change: object) => Promise<boolean>;
  busy: boolean;
};
const Context = createContext<Admin | null>(null);
export const useAdmin = () => useContext(Context)!;
export const active = (o: Ticket) =>
  !["Delivered", "Collected", "Cancelled"].includes(o.status);
const links = [
  ["/admin", "Overview", LayoutDashboard],
  ["/admin/orders", "Orders", ClipboardList],
  ["/admin/menu", "Menu items", UtensilsCrossed],
  ["/admin/menu/new", "Add menu item", PlusCircle],
  ["/admin/upcoming-deals", "Upcoming deals", CalendarClock],
  ["/admin/reviews", "Reviews", MessageSquare],
] as const;
function Brand() {
  return (
    <div className="brand">
      <span>
        <ChefHat size={24} />
      </span>
      Cheese N Crunch
    </div>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const [key, setKey] = useState(""),
    [data, setData] = useState<Data | null>(null),
    [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false),
    [open, setOpen] = useState(false);
  const seq = useRef(0);
  async function request(secret: string, change?: object, background = false) {
    const n = ++seq.current;
    if (!background) {
      setBusy(true);
      setMessage("");
    }
    try {
      const multi = change instanceof FormData;
      const result = await fetch("/api/admin", {
        method: change ? "POST" : "GET",
        headers: {
          Authorization: "Bearer " + secret,
          ...(multi ? {} : { "Content-Type": "application/json" }),
        },
        body: multi ? change : JSON.stringify(change),
      });
      const value = await result.json();
      if (n !== seq.current) return false;
      if (!result.ok) {
        if (result.status === 401) {
          setKey("");
          setData(null);
        }
        throw Error(value.error);
      }
      setKey(secret);
      setData(value);
      if (change) setMessage("Changes saved.");
      return true;
    } catch (e) {
      if (n === seq.current)
        setMessage(e instanceof Error ? e.message : "Could not connect.");
      return false;
    } finally {
      if (!background) setBusy(false);
    }
  }
  useEffect(() => {
    setOpen(false);
  }, [path]);
  useEffect(() => {
    if (!key || busy || path.startsWith("/admin/menu")) return;
    const timer = setInterval(() => request(key, undefined, true), 15000);
    return () => clearInterval(timer);
  }, [key, busy, path]);
  const current = links.find(([href]) => path === href);
  if (!data)
    return (
      <div className="kitchen login">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            request(String(new FormData(e.currentTarget).get("key")).trim());
          }}
        >
          <Brand />
          <h1>Admin sign in</h1>
          <p>Manage your menu and kitchen orders.</p>
          <label>
            Admin key
            <input
              name="key"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          <button className="primary" disabled={busy}>
            <LockKeyhole size={17} />
            {busy ? "Signing in…" : "Sign in"}
          </button>
          {message && <p role="alert">{message}</p>}
          <a href="/">← Back to storefront</a>
        </form>
      </div>
    );
  return (
    <Context.Provider
      value={{ ...data, busy, save: (change) => request(key, change) }}
    >
      <div
        className="kitchen workspace"
        onKeyDown={(e) => {
          if (e.key === "Escape") setOpen(false);
        }}
      >
        {open && (
          <button
            aria-label="Close sidebar"
            className="shade"
            onClick={() => setOpen(false)}
          />
        )}
        <div className={"rail " + (open ? "shown" : "")}>
          <Brand />
          <small>Workspace</small>
          <div role="navigation" aria-label="Admin">
            {links.map(([href, title, Icon]) => {
              const count =
                href === "/admin/orders"
                  ? data.orders.filter(active).length
                  : href === "/admin/reviews"
                    ? data.reviews.filter((r) => !r.approved).length
                    : 0;
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={
                    (current?.[0] ?? "/admin/menu") === href
                      ? "page"
                      : undefined
                  }
                  onClick={() => setOpen(false)}
                >
                  <Icon size={19} />
                  {title}
                  {count > 0 && <b>{count}</b>}
                </Link>
              );
            })}
          </div>
          <div className="bottom">
            <a href="/" target="_blank" rel="noopener">
              <ArrowUpRight size={18} />
              View storefront
            </a>
            <button
              onClick={() => {
                ++seq.current;
                setData(null);
                setKey("");
                setOpen(false);
                setMessage("");
              }}
            >
              <LogOut size={18} />
              Sign out
            </button>
          </div>
        </div>
        <div className="right">
          <div className="top">
            <button
              className="mobile-toggle"
              aria-label="Open sidebar"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              <Menu />
            </button>
            <span>
              Admin &nbsp; / &nbsp; <b>{current?.[1] ?? "Edit menu item"}</b>
            </span>
            <span className="identity">
              Kitchen admin <b>KA</b>
            </span>
          </div>
          <div className="content">
            {message && (
              <div role="status" className="notice">
                {message}
                <button aria-label="Dismiss" onClick={() => setMessage("")}>
                  <X size={17} />
                </button>
              </div>
            )}
            {children}
          </div>
        </div>
      </div>
    </Context.Provider>
  );
}
