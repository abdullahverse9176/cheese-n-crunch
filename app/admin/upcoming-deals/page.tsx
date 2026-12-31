"use client";
import { useState } from "react";
import Link from "next/link";
import { useAdmin } from "../shell";
import type { UpcomingDeal } from "../../upcoming";

export default function UpcomingDeals() {
  const { upcoming, menu, busy, save } = useAdmin();
  const [editing, edit] = useState<UpcomingDeal | null>();
  const today = new Date().toLocaleDateString("sv-SE", {
    timeZone: "Asia/Karachi",
  });

  if (editing !== undefined)
    return (
      <form
        className="box stack"
        onSubmit={async (event) => {
          event.preventDefault();
          const form = new FormData(event.currentTarget);
          if (
            await save({
              action: "saveDeal",
              id: editing?.id,
              name: form.get("name"),
              description: form.get("description"),
              product: Number(form.get("product")),
              price: form.get("price") ? Number(form.get("price")) : null,
              launch: form.get("launch") || null,
              published: Number(form.has("published")),
            })
          )
            edit(undefined);
        }}
      >
        <h1>{editing ? "Edit" : "Add"} upcoming deal</h1>
        <label>
          Deal name
          <input
            name="name"
            required
            maxLength={80}
            defaultValue={editing?.name}
          />
        </label>
        <label>
          Description
          <textarea
            name="description"
            required
            maxLength={300}
            defaultValue={editing?.description}
          />
        </label>
        <label>
          Use photo from
          <select name="product" defaultValue={editing?.product}>
            {menu.profiles.map(({ name }, id) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <div className="pair">
          <label>
            Price in Rs. (optional)
            <input
              type="number"
              name="price"
              min={1}
              defaultValue={editing?.price ?? ""}
            />
          </label>
          <label>
            Launch date (optional)
            <input
              type="date"
              name="launch"
              defaultValue={editing?.launch ?? ""}
            />
          </label>
        </div>
        <p>
          Previews disappear on launch day (Pakistan time). Add the offer to the
          menu separately to accept orders.
        </p>
        <label className="switch">
          <input
            name="published"
            type="checkbox"
            defaultChecked={!!editing?.published}
          />
          Publish preview
        </label>
        <div className="between">
          <button type="button" disabled={busy} onClick={() => edit(undefined)}>
            Cancel
          </button>
          <button disabled={busy} className="primary">
            Save deal
          </button>
        </div>
      </form>
    );
  return (
    <>
      <div className="heading">
        <h1>Upcoming deals</h1>
        <button className="primary" disabled={busy} onClick={() => edit(null)}>
          Add deal
        </button>
      </div>
      <div className="stack">
        <Link href="/deals#upcoming">View deals ↗</Link>
        {!upcoming.length && <div className="box">No upcoming deals yet.</div>}
        {upcoming.map((deal) => {
          const expired = deal.launch && deal.launch <= today;
          return (
            <article className="box" key={deal.id}>
              <div className="between">
                <h2>{deal.name}</h2>
                <span
                  className={
                    "badge " + (expired || !deal.published ? "off" : "")
                  }
                >
                  {expired ? "Ended" : deal.published ? "Published" : "Draft"}
                </span>
              </div>
              <p>{deal.description}</p>
              <p>
                {deal.price ? "Rs. " + deal.price : "Price pending"} ·{" "}
                {deal.launch || "Date pending"}
              </p>
              <div className="between">
                <button
                  disabled={busy}
                  className="primary"
                  onClick={() => edit(deal)}
                >
                  Edit
                </button>
                {!expired && (
                  <button
                    disabled={busy}
                    onClick={() =>
                      save({
                        ...deal,
                        action: "saveDeal",
                        published: 1 - deal.published,
                      })
                    }
                  >
                    {deal.published ? "Hide" : "Publish"}
                  </button>
                )}
                <button
                  disabled={busy}
                  onClick={() =>
                    confirm("Delete " + deal.name + "?") &&
                    save({ action: "deleteDeal", id: deal.id })
                  }
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
