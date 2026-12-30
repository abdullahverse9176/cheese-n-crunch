"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { reviews, sampleReviews } from "./highlights";

export default function Reviews({ fullPage = false }) {
  const Heading = fullPage ? "h1" : "h2";
  const entries = reviews.length ? reviews : sampleReviews;
  const [rating, setRating] = useState(0);
  const average = entries.reduce((sum, entry) => sum + entry.stars, 0) / entries.length;
  const visible = fullPage
    ? entries.filter((entry) => !rating || entry.stars === rating)
    : entries.slice(0, 3);
  const [message, setMessage] = useState("");
  const [quote, setQuote] = useState("");
  const [stars, setStars] = useState("5");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cnc-review") || "null");
      if (typeof saved?.quote === "string" && /^[1-5]$/.test(saved.stars)) {
        setQuote(saved.quote);
        setStars(saved.stars);
      }
    } catch {}
  }, []);
  return (
    <section id="reviews">
      <Heading>Customer <em>Reviews</em></Heading>
      {!reviews.length && <strong className="sample-label">Sample reviews · Demo only</strong>}
      {fullPage && (
        <>
          <p className="rating-summary">
            <b>★ {average.toFixed(1)} / 5</b> · {entries.length} {entries.length === 1 ? "review" : "reviews"}
          </p>
          <div className="filters" role="group" aria-label="Filter by rating">
            {[0, ...new Set(entries.map((entry) => entry.stars).sort((a, b) => b - a))].map((value) => (
              <button key={value} aria-pressed={rating === value} onClick={() => setRating(value)}>
                {value ? value + (value === 1 ? " star" : " stars") : "All reviews"}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="grid" aria-live="polite">
        {visible.map(({ name, quote, stars }) => (
          <article key={quote}>
            <strong aria-label={stars + " stars"}>{"★".repeat(stars)}</strong>
            <p>“{quote}”</p>
            <b>{name}</b>
          </article>
        ))}
      </div>
      {!fullPage && <Link className="story-link" href="/reviews">View all reviews →</Link>}
      <form onChange={() => setMessage("")} onSubmit={(event) => {
        event.preventDefault();
        if (!quote.trim()) return setMessage("Write a few words first.");
        try {
          localStorage.setItem("cnc-review", JSON.stringify({ quote, stars }));
          setMessage("Review saved on this device.");
        } catch {
          setMessage("Enable browser storage to save your review.");
        }
      }}>
        <h3>How was your meal?</h3>
        <p>Demo only. Your review stays in this browser and won’t be published.</p>
        <label>Rating
          <select value={stars} onChange={(e) => setStars(e.target.value)}>
            {[5, 4, 3, 2, 1].map(n => <option key={n} value={n}>{"★".repeat(n)} ({n}/5)</option>)}
          </select>
        </label>
        <label>Your review
          <textarea required maxLength={500} rows={3} value={quote}
            placeholder="What did you try?" onChange={(e) => setQuote(e.target.value)} />
        </label>
        <button className="pill">Save review</button>
        <span role="status">{message}</span>
      </form>
    </section>
  );
}
