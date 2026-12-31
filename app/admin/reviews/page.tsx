"use client";
import { useAdmin } from "../shell";
export default function Reviews() {
  const { reviews, busy, save } = useAdmin();
  return (
    <>
      <div className="heading">
        <h1>Reviews</h1>
      </div>
      <div className="stack">
        {!reviews.length && <div className="box">No customer reviews yet.</div>}
        {reviews.map((r) => (
          <div className="box" key={r.id}>
            <h2>
              {r.name} · {r.stars}/5
            </h2>
            <p>{r.quote}</p>
            <div className="between">
              {r.approved ? (
                <span className="badge">Published</span>
              ) : (
                <button
                  disabled={busy}
                  className="primary"
                  onClick={() => save({ action: "approve", id: r.id })}
                >
                  Publish
                </button>
              )}
              <button
                disabled={busy}
                onClick={() =>
                  confirm("Delete review?") &&
                  save({ action: "delete", id: r.id })
                }
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
