"use client";
import { useEffect, useState, useRef } from "react";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  Flame,
  Plus,
  Minus,
  X,
  Menu,
  Asterisk,
  Check,
} from "lucide-react";
const items = [
  [
    "Crunch Zinger",
    "Burgers",
    549,
    "Crispy chicken, melted cheddar, pickles and our signature spicy mayo.",
  ],
  [
    "Chicken Fajita",
    "Pizza",
    999,
    "A cheesy pizza topped with seasoned chicken and colourful peppers.",
  ],
  [
    "Loaded Fries",
    "Fries",
    399,
    "Golden fries loaded with melted cheese and jalapeños.",
  ],
  [
    "Crunch Wrap",
    "Wraps",
    449,
    "Crispy chicken, fresh lettuce and spicy mayo in a toasted tortilla.",
  ],
  [
    "Buffalo Wings",
    "Wings",
    599,
    "Six crispy wings tossed in tangy buffalo sauce.",
  ],
  [
    "Crunch Combo",
    "Deals",
    849,
    "One Crunch Zinger and a serving of loaded fries.",
  ],
] as const;
const slides = [
  ["More cheese.", "More crunch."],
  ["More slices.", "More cheese."],
  ["Golden fries.", "Fully loaded."],
];
function Food({ id }: { id: number }) {
  return (
    <img
      src={id === 0 || id === 5 ? "/burger.webp" : "/food" + (id - 1) + ".webp"}
      alt={items[id][0]}
    />
  );
}
function Logo() {
  return (
    <a className="logo" href="#home">
      Cheese <span>N</span>
      <br />
      Crunch
    </a>
  );
}
type Cart = Record<number, number>;
export default function Home() {
  const [slide, setSlide] = useState(0),
    [filter, setFilter] = useState("All"),
    [open, setOpen] = useState(false),
    [cart, setCart] = useState<Cart>({}),
    [copied, setCopied] = useState(false);
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    try {
      setCart(JSON.parse(localStorage.getItem("bag") || "{}"));
    } catch {}
  }, []);
  function change(i: number, n: number) {
    const updated = { ...cart, [i]: Math.max(0, (cart[i] || 0) + n) };
    setCart(updated);
    setCopied(false);
    try {
      localStorage.setItem("bag", JSON.stringify(updated));
    } catch {}
  }
  const count = Object.values(cart).reduce((a, b) => a + b, 0);
  const total = items.reduce((s, item, i) => s + item[2] * (cart[i] || 0), 0);
  async function copy() {
    const summary =
      items
        .map(([name], i) => (cart[i] ? cart[i] + " × " + name : ""))
        .filter(Boolean)
        .join("\n") +
      "\nTotal Rs. " +
      total;
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
    } catch {
      window.prompt("Copy order", summary);
    }
  }
  return (
    <main id="home">
      <header>
        <div className="wrap bar">
          <Logo />
          <nav className={open ? "open" : ""} onClick={() => setOpen(false)}>
            {["Home", "Menu", "Deals", "About Us"].map((t, i) => (
              <a
                key={t}
                href={"#" + t.split(" ")[0].toLowerCase()}
                onClick={() => setFilter("All")}
              >
                {t}
              </a>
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
            <a className="pill" href="#menu" onClick={() => setFilter("All")}>
              Order Now <ArrowRight size={19} />
            </a>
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
      <section className="hero">
        <div className="wrap stage">
          <div className="copy" key={slide}>
            <strong>
              <Flame fill="currentColor" size={20} /> Fresh. Hot. Delicious.
            </strong>
            <h1>
              {slides[slide][0]}
              <br />
              <em>{slides[slide][1]}</em>
            </h1>
            <p>
              {slide === 0
                ? "Juicy burgers, cheesy pizzas and crispy bites. Freshly made to hit the spot."
                : items[slide][3]}
            </p>
            <a className="pill" href="#menu" onClick={() => setFilter("All")}>
              Explore Menu <ArrowRight size={21} />
            </a>
          </div>
          <div className="product">
            <div key={slide}>
              <Food id={slide} />
            </div>
            <svg viewBox="0 0 600 440" aria-hidden="true">
              <path d="M99 90l-35 -18 M111 74l-28 -38 M129 63l-6 -25 M511 377q48 11 64 -39q6 -29 -14 -18q-13 12 18 29 M511 377l24 -14 M511 377l21 16" />
            </svg>
            <div className="price">
              <small>Only</small>Rs. {items[slide][2]}
            </div>
          </div>
          <div className="controls">
            <button
              aria-label="Previous slide"
              onClick={() => setSlide((slide + 2) % 3)}
            >
              <ArrowLeft />
            </button>
            {slides.map((_, i) => (
              <button
                key={i}
                className={"dot " + (slide === i ? "on" : "")}
                aria-label={"Show " + items[i][0]}
                onClick={() => setSlide(i)}
              />
            ))}
            <button
              aria-label="Next slide"
              onClick={() => setSlide((slide + 1) % 3)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
      </section>
      <div className="strip">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} aria-hidden={i !== 0}>
            {[
              "Fresh Ingredients",
              "Extra Cheesy",
              "Fast Delivery",
              "Always Crispy",
              "Made to Order",
            ].map((t) => (
              <span key={t}>
                <Asterisk strokeWidth={4} />
                {t}
              </span>
            ))}
          </div>
        ))}
      </div>
      <section className="wrap menu" id="menu">
        <h2>
          Explore Our <em>Menu</em>
        </h2>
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
            type !== "Deals" && (filter === "All" || filter === type) ? (
              <article key={name}>
                <Food id={i} />
                <h3>{name}</h3>
                <p>{desc}</p>
                <div>
                  Rs. {price}
                  <button
                    aria-label={"Add " + name}
                    onClick={() => {
                      change(i, 1);
                      drawer.current?.showModal();
                    }}
                  >
                    <Plus />
                  </button>
                </div>
              </article>
            ) : null,
          )}
        </div>
        <section id="deals">
          <div>
            <strong>Combo Deal</strong>
            <h2>Crunch Combo</h2>
            <p>{items[5][3]}</p>
            <button
              className="pill"
              onClick={() => {
                change(5, 1);
                drawer.current?.showModal();
              }}
            >
              Add for Rs. 849 <Plus />
            </button>
          </div>
          <aside>
            <Food id={5} />
            <Food id={2} />
          </aside>
        </section>
        <section id="about">
          <h2>
            About <em>Us</em>
          </h2>
          <p>
            At Cheese N Crunch, we’re all about the contrast between melted
            cheese and a crispy bite. Our menu brings together spicy chicken,
            loaded fries and pizzas made for sharing.
          </p>
        </section>
      </section>
      <footer>
        <Logo />© Cheese N Crunch
      </footer>
      <dialog
        ref={drawer}
        onClick={(e) => {
          if (e.target === e.currentTarget) drawer.current?.close();
        }}
        aria-label="Your cart"
      >
        <div>
          <button
            style={{ float: "right" }}
            aria-label="Close cart"
            onClick={() => drawer.current?.close()}
          >
            <X />
          </button>
          <h3>Your Cart ({count})</h3>
          {items.map(([name, , price], i) =>
            cart[i] ? (
              <div className="row" key={i}>
                <div>
                  {name}
                  <br />
                  Rs. {price * cart[i]}
                </div>
                <button
                  aria-label={"Remove one " + name}
                  onClick={() => change(i, -1)}
                >
                  <Minus />
                </button>
                {cart[i]}
                <button
                  aria-label={"Add one " + name}
                  onClick={() => change(i, 1)}
                >
                  <Plus />
                </button>
              </div>
            ) : null,
          )}
          {count ? (
            <>
              <h3>Total Rs. {total}</h3>
              <p>Preview menu · Online ordering isn’t live yet.</p>
              <button className="pill" onClick={copy}>
                {copied ? (
                  <>
                    <Check />
                    Copied
                  </>
                ) : (
                  "Copy order"
                )}
              </button>
            </>
          ) : (
            <p>Your cart is empty.</p>
          )}
          <a
            href="#menu"
            onClick={() => {
              setFilter("All");
              drawer.current?.close();
            }}
          >
            Browse menu
          </a>
        </div>
      </dialog>
    </main>
  );
}
