export const items = [
  [
    "Crunch Zinger",
    "Burgers",
    549,
    "Crispy chicken, melted cheddar, pickles and our signature spicy mayo.",
  ],
  [
    "Chicken Fajita",
    "Pizza",
    999,
    "A cheesy pizza topped with seasoned chicken and colourful peppers.",
  ],
  [
    "Loaded Fries",
    "Fries",
    399,
    "Golden fries loaded with melted cheese and jalapeños.",
  ],
  [
    "Crunch Wrap",
    "Wraps",
    449,
    "Crispy chicken, fresh lettuce and spicy mayo in a toasted tortilla.",
  ],
  [
    "Buffalo Wings",
    "Wings",
    599,
    "Six crispy wings tossed in tangy buffalo sauce.",
  ],
  [
    "Crunch Combo",
    "Deals",
    849,
    "One Crunch Zinger and a serving of loaded fries.",
  ],
] as const;
export function Food({ id }: { id: number }) {
  return (
    <img
      src={id === 0 || id === 5 ? "/burger.webp" : "/food" + (id - 1) + ".webp"}
      alt={items[id][0]}
    />
  );
}

export const slug = (i: number) =>
  items[i][0].toLowerCase().replaceAll(" ", "-");
export const product = (i: number) => "/menu/" + slug(i);
