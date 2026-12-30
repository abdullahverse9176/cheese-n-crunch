"use client";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Flame, Asterisk } from "lucide-react";
import { items, Food } from "./catalog";
import { Browse, Deal } from "./browse";
const slides = [
  ["More cheese.", "More crunch."],
  ["More slices.", "More cheese."],
  ["Golden fries.", "Fully loaded."],
];
export default function Home() {
  const [slide, setSlide] = useState(0);
  return (
    <>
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
            <a className="pill" href="/menu">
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
        <Browse />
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
        </section>
      </section>
    </>
  );
}
