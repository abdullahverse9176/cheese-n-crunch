"use client";
import Link from "next/link";
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <section className="wrap menu" role="alert">
      <h1>
        Couldn’t load <em>this page</em>
      </h1>
      <p>Check your connection and try again.</p>
      <button className="pill" onClick={retry}>
        Try again
      </button>
      <div>
        <Link className="story-link" href="/menu">
          Explore menu →
        </Link>
      </div>
    </section>
  );
}
