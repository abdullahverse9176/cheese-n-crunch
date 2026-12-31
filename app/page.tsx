"use client";
import Reviews from "./reviews";
import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Flame, Asterisk } from "lucide-react";
import { useBag } from "./store";
import { Food } from "./food";
import { Browse, Deal } from "./browse";
const slides = [
  ["More cheese.", "More crunch."],
  ["More slices.", "More cheese."],
  ["Golden fries.", "Fully loaded."],
];
export default function Home() {
  const { items, disabled } = useBag();
  const [slide, setSlide] = useState(0);
  return (
    <>
      <section className="hero">
        <div className="wrap stage">
          <div className="copy" aria-live="polite" key={slide}>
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
            <a className="pill" href="/menu">
              Explore Menu <ArrowRight size={21} />
            </a>
          </div>
          <div className="product">
            <div key={slide}>
              <Food id={slide} hero />
            </div>
            <svg viewBox="0 0 600 440" aria-hidden="true">
              <path d="M99 90l-35 -18 M111 74l-28 -38 M129 63l-6 -25 M511 377q48 11 64 -39q6 -29 -14 -18q-13 12 18 29 M511 377l24 -14 M511 377l21 16" />
            </svg>
            <div className="price">
              {disabled.includes(slide) ? (
                "Sold out"
              ) : (
                <>
                  <small>Only</small>Rs. {items[slide][2]}
                </>
              )}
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
                aria-pressed={slide === i}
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
        <Browse />
        {!disabled.includes(1) && (
          <section className="pizza-feature">
            <Food id={1} />
            <div>
              <strong>From Rs. {items[1][2]}</strong>
              <h2>
                Your pizza.
                <br />
                <span>Your way.</span>
              </h2>
              <p>
                Start with {items[1][0]}. Pick your size and crust, then pile
                on extra cheese, chicken or jalapeños.
              </p>
              <Link className="pill" href="/build-pizza">
                Build Your Pizza <ArrowRight size={21} />
              </Link>
            </div>
          </section>
        )}
        <Deal />
        <section id="about">
          <h2>
            About <em>Us</em>
          </h2>
          <p>
            At Cheese N Crunch, we’re all about the contrast between melted
            cheese and a crispy bite. Our menu brings together spicy chicken,
            loaded fries and pizzas made for sharing.
          </p>
          <Link className="story-link" href="/about">
            More about us <ArrowRight size={18} />
          </Link>
        </section>
        <Reviews />
        <section className="home-faq">
          <h2>
            Got <em>questions?</em>
          </h2>
          <div>
            <details>
              <summary>What comes in the {items[5][0]}?</summary>
              <p>
                {items[5][3]}{" "}
                {disabled.includes(5)
                  ? "Currently sold out."
                  : "The combo costs Rs. " + items[5][2] + "."}
              </p>
            </details>
            <details>
              <summary>Can I choose pickup or delivery?</summary>
              <p>
                Choose either option at checkout. Check{" "}
                <Link href="/locations">Locations</Link> for branch and delivery
                updates.
              </p>
            </details>
            <details>
              <summary>Where can I see my order status?</summary>
              <p>
                Open <Link href="/track-order">Track Order</Link> in the same
                browser or use your private tracking link.
              </p>
            </details>
          </div>
        </section>
      </section>
    </>
  );
}
