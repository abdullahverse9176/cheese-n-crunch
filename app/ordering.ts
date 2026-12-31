export const sizes = ["Regular", "Large", "Family"];
export const toppings = ["Extra cheese", "Jalapeños", "Extra chicken"];
export const costs = [150, 70, 200];
export const upgrades = [0, 350, 650];
export function surcharge(id: number, option: string) {
  if (option === "") return 0;
  if (id !== 1 || typeof option !== "string") return null;
  const [size, crust, ...extras] = option.split(" · ");
  if (
    !sizes.includes(size) ||
    !["Classic", "Thin & crispy"].includes(crust) ||
    new Set(extras).size !== extras.length ||
    extras.some((x) => !toppings.includes(x))
  )
    return null;
  return (
    upgrades[sizes.indexOf(size)] +
    extras.reduce((sum, x) => sum + costs[toppings.indexOf(x)], 0)
  );
}
export type Product = readonly [string, string, number, string];
export type Menu = {
  items: Product[];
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
