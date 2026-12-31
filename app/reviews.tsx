"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Review } from "./ordering";
import { reviews } from "./highlights";

export default function Reviews({ fullPage = false }) {
  const Heading = fullPage ? "h1" : "h2";
  const [published, setPublished] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true),
    [failed, setFailed] = useState(false),
    [attempt, retry] = useState(0),
    [sending, setSending] = useState(false);
  const entries = [...published, ...reviews];
  const [rating, setRating] = useState(0);
  const average =
    entries.reduce((sum, entry) => sum + entry.stars, 0) / entries.length;
  const visible = fullPage
    ? entries.filter((entry) => !rating || entry.stars === rating)
    : entries.slice(0, 3);
  const [message, setMessage] = useState("");
  const [quote, setQuote] = useState("");
  const [stars, setStars] = useState("5");
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setFailed(false);
    fetch("/api/reviews", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(setPublished)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [attempt]);
  return (
    <section id="reviews">
      <Heading>
        Customer <em>Reviews</em>
      </Heading>
      {loading && <p role="status">Loading reviews…</p>}
      {failed && (
        <div role="alert">
          Reviews couldn’t load.{" "}
          <button className="story-link" onClick={() => retry(attempt + 1)}>
            Try again
          </button>
        </div>
      )}
      {!failed && !loading && !entries.length && (
        <strong className="sample-label">
          Be the first to review your meal.
        </strong>
      )}
      {fullPage && entries.length > 0 && (
        <>
          <p className="rating-summary">
            <b>★ {average.toFixed(1)} / 5</b> · {entries.length}{" "}
            {entries.length === 1 ? "review" : "reviews"}
          </p>
          <div className="filters" role="group" aria-label="Filter by rating">
            {[
              0,
              ...new Set(
                entries.map((entry) => entry.stars).sort((a, b) => b - a),
              ),
            ].map((value) => (
              <button
                key={value}
                aria-pressed={rating === value}
                onClick={() => setRating(value)}
              >
                {value
                  ? value + (value === 1 ? " star" : " stars")
                  : "All reviews"}
              </button>
            ))}
          </div>
        </>
      )}
      <div className="grid" aria-live="polite">
        {visible.map(({ name, quote, stars }, i) => (
          <article key={i}>
            <strong aria-label={stars + " stars"}>{"★".repeat(stars)}</strong>
            <p>“{quote}”</p>
            <b>{name}</b>
          </article>
        ))}
      </div>
      {!fullPage && (
        <Link className="story-link" href="/reviews">
          View all reviews →
        </Link>
      )}
      <form
        onChange={() => setMessage("")}
        onSubmit={async (event) => {
          event.preventDefault();
          if (!quote.trim()) return setMessage("Write a few words first.");
          if (sending) return;
          setSending(true);
          try {
            const res = await fetch("/api/reviews", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                name: new FormData(event.currentTarget).get("name"),
                stars: Number(stars),
                quote,
              }),
            });
            if (!res.ok) throw Error();
            setQuote("");
            setMessage("Thanks! Your review is awaiting approval.");
          } catch {
            setMessage("Could not submit your review. Please try again.");
          } finally {
            setSending(false);
          }
        }}
      >
        <h3>How was your meal?</h3>
        <p>Your display name and review will be public after approval.</p>
        <label>
          Display name
          <input name="name" required maxLength={50} />
        </label>
        <label>
          Rating
          <select value={stars} onChange={(e) => setStars(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>
                {"★".repeat(n)} ({n}/5)
              </option>
            ))}
          </select>
        </label>
        <label>
          Your review
          <textarea
            required
            maxLength={500}
            rows={3}
            value={quote}
            placeholder="What did you try?"
            onChange={(e) => setQuote(e.target.value)}
          />
        </label>
        <button disabled={sending} className="pill">
          {sending ? "Sending…" : "Submit review"}
        </button>
        <span role="status">{message}</span>
      </form>
    </section>
  );
}
