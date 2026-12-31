"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, Trash2, Upload, Check, ImageIcon } from "lucide-react";
import { photos, items } from "../../catalog";
import type { Choice } from "../../ordering";
import { useAdmin } from "../shell";

function Options({
  title,
  list,
  set,
  required = false,
}: {
  title: string;
  list: Choice[];
  set: (x: Choice[]) => void;
  required?: boolean;
}) {
  const sizes = title === "Sizes";
  function patch(i: number, value: Partial<Choice>) {
    set(list.map((x, j) => (i === j ? { ...x, ...value } : x)));
  }
  return (
    <div className="box">
      <div className="between">
        <h2>{title}</h2>
        <button
          type="button"
          className="secondary"
          disabled={list.length >= 20}
          onClick={() => set([...list, { name: "", extra: 0 }])}
        >
          <Plus size={15} />
          {sizes ? "Add size" : "Add extra"}
        </button>
      </div>
      <p>
        {sizes
          ? "The first size uses the base price. Enter the extra charge for larger sizes."
          : "Customers can choose multiple extras."}
      </p>
      {list.map((x, i) => (
        <div className="option" key={i}>
          <label>
            {sizes ? "Size" : "Extra"} {i + 1}
            <input
              maxLength={40}
              required
              placeholder={sizes ? "Regular" : "Extra cheese"}
              value={x.name}
              onChange={(e) => patch(i, { name: e.target.value })}
            />
          </label>
          <label>
            Extra (Rs.)
            <input
              type="number"
              required
              min={0}
              max={100000}
              disabled={sizes && i === 0}
              value={x.extra}
              placeholder="0"
              onChange={(e) => patch(i, { extra: Number(e.target.value) })}
            />
          </label>
          <button
            type="button"
            disabled={required && list.length === 1}
            aria-label={"Remove " + title + " " + (i + 1)}
            onClick={() =>
              set(
                list
                  .filter((_, j) => j !== i)
                  .map((v, k) => (sizes && !k ? { ...v, extra: 0 } : v)),
              )
            }
          >
            <Trash2 size={17} />
          </button>
        </div>
      ))}
    </div>
  );
}
export default function Editor({ id }: { id?: number }) {
  const { menu, products, save, busy } = useAdmin(),
    router = useRouter();
  const editing = id !== undefined;
  const old = editing ? menu.profiles[id] : undefined;
  const [name, setName] = useState(old?.name ?? ""),
    [category, setCategory] = useState(old?.category ?? ""),
    [price, setPrice] = useState(
      editing ? String(menu.items[id]?.[2] ?? "") : "",
    ),
    [description, setDescription] = useState(
      editing ? (menu.items[id]?.[3] ?? "") : "",
    );
  const [image, setImage] = useState(old?.image ?? ""),
    [file, setFile] = useState<File>(),
    [preview, setPreview] = useState("");
  const [hot, setHot] = useState(old?.hot ?? false),
    [featured, setFeatured] = useState(old?.featured ?? false),
    [available, setAvailable] = useState(
      editing ? !!products[id]?.available : true,
    );
  const [variants, setVariants] = useState(old?.variants ?? []),
    [addons, setAddons] = useState(old?.addons ?? []);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  if (editing && !old)
    return <Link href="/admin/menu">Item not found. Back to menu →</Link>;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (!file && !image) {
          setError("Choose a menu photo.");
          return;
        }
        const form = new FormData();
        form.set(
          "item",
          JSON.stringify({
            action: editing ? "product" : "create",
            id,
            name,
            category,
            description,
            price: Number(price),
            hot,
            available,
            featured,
            image,
            variants,
            addons,
          }),
        );
        if (file) form.set("photo", file);
        if (await save(form)) router.push("/admin/menu");
        else window.scrollTo(0, 0);
      }}
    >
      <div className="heading">
        <div>
          <h1>{editing ? "Edit menu item" : "Add menu item"}</h1>
          <p>
            {editing
              ? "Update this item on the storefront."
              : "Create a dish or deal for your storefront."}
          </p>
        </div>
        <Link href="/admin/menu" className="secondary">
          Cancel
        </Link>
      </div>
      <div className="editor">
        <div className="stack">
          <div className="box">
            <h2>Item details</h2>
            <label>
              Item name
              <input
                value={name}
                required
                maxLength={70}
                placeholder="e.g. Spicy chicken burger"
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <div className="pair">
              <label>
                Category
                <input
                  list="categories"
                  required
                  maxLength={35}
                  placeholder="Select or type a category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                />
              </label>
              <datalist id="categories">
                {[...new Set(menu.items.map((i) => i[1]))].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <label>
                Base price (Rs.)
                <input
                  type="number"
                  required
                  min="1"
                  max="100000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="549"
                />
              </label>
            </div>
            <label>
              Description
              <textarea
                rows={4}
                required
                maxLength={500}
                placeholder="Ingredients, serving size and flavour…"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </label>
          </div>
          <div className="box">
            <h2>Menu photo</h2>
            <label className="upload">
              <Upload size={20} />
              {file?.name || "Upload a photo"}
              <small>JPG, PNG or WebP · Up to 5 MB</small>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  if (f.size > 5000000) {
                    setError("Maximum size is 5 MB.");
                    return;
                  }
                  setFile(f);
                  setError("");
                }}
              />
            </label>
            <p>Or choose from your gallery</p>
            <div className="gallery">
              {photos.map((src, i) => (
                <button
                  type="button"
                  key={src}
                  aria-pressed={!file && image === src}
                  onClick={() => {
                    setFile(undefined);
                    setImage(src);
                    setError("");
                  }}
                >
                  <img src={src} alt={items[i][0]} />
                </button>
              ))}
            </div>
            {error && <p role="alert">{error}</p>}
          </div>
          <Options
            title="Sizes"
            list={variants}
            set={setVariants}
            required={id === 1}
          />
          <Options title="Add-ons" list={addons} set={setAddons} />
        </div>
        <div className="stack preview">
          <div className="box">
            <h2>Live preview</h2>
            <div className="photo-frame">
              {preview || image ? (
                <img src={preview || image} alt="Menu preview" />
              ) : (
                <ImageIcon size={36} />
              )}
            </div>
            <p>
              {category || "Category"}
              {hot && " · 🌶 Hot"}
            </p>
            <h2>{name || "Item name"}</h2>
            <p>{description || "Your description will appear here."}</p>
            <div className="between">
              <b>Rs. {price || "0"}</b>
              <span className={"badge " + (!available ? "off" : "")}>
                {available ? "Available" : "Sold out"}
              </span>
            </div>
          </div>
          <div className="box">
            <h2>Display options</h2>
            <label className="switch">
              <input
                type="checkbox"
                checked={available}
                onChange={(e) => setAvailable(e.target.checked)}
              />
              Available to order
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={hot}
                onChange={(e) => setHot(e.target.checked)}
              />
              Hot / spicy
            </label>
            <label className="switch">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Feature in Our Picks
            </label>
          </div>
          <button disabled={busy} className="primary">
            <Check size={18} />
            {busy ? "Saving…" : editing ? "Save changes" : "Create item"}
          </button>
        </div>
      </div>
    </form>
  );
}
