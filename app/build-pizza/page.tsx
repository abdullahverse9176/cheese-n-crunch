import Configure from "../configure";
export const metadata = {
  description:
    "Choose your Chicken Fajita pizza size, crust and toppings and see the price as you build.",
  title: "Build a pizza | Cheese N Crunch",
};
export default function Pizza() {
  return <Configure id={1} builder />;
}
