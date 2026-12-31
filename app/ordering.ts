export type Choice = { name: string; extra: number };
export type Profile = {
  name: string;
  category: string;
  image: string;
  hot: boolean;
  featured: boolean;
  variants: Choice[];
  addons: Choice[];
};
export function surcharge(id: number, option: string, profile: Profile) {
  if (option === "") return 0;
  if (!profile || typeof option !== "string") return null;
  const parts = option.split(" · ");
  let total = 0;
  if (profile.variants.length) {
    const size = parts.shift();
    const variant = profile.variants.find((x) => x.name === size);
    if (!variant) return null;
    total += variant.extra;
  }
  if (id === 1 && !["Classic", "Thin & crispy"].includes(parts.shift() || ""))
    return null;
  if (new Set(parts).size !== parts.length) return null;
  for (const part of parts) {
    const addon = profile.addons.find((x) => x.name === part);
    if (!addon) return null;
    total += addon.extra;
  }
  return total;
}
export type Product = readonly [string, string, number, string];
export type Menu = {
  items: Product[];
  profiles: Profile[];
  disabled: number[];
  areas: string[];
  whatsapp: string;
  cards: boolean;
};
export type Review = { id: number; name: string; stars: number; quote: string };
export type Receipt = {
  id: string;
  lines: string[];
  mode: string;
  total: number;
  fee: number;
  discount: number;
  payment: string;
  status: string;
  paid: number;
  created: string;
};
export type Ticket = Receipt & { name: string; phone: string; address: string };
export function stages(mode: string) {
  return [
    "Pending",
    "Accepted",
    "Preparing",
    ...(mode === "Pickup"
      ? ["Ready for pickup", "Collected"]
      : ["Out for delivery", "Delivered"]),
  ];
}
