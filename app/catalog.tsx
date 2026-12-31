const dishes = [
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
] as const;

export const combos = [
  {
    name: "Crunch Combo",
    parts: [0, 2],
    price: 849,
    description: "One Crunch Zinger and a serving of loaded fries.",
  },
  {
    name: "Wrap & Fries",
    parts: [3, 2],
    price: 749,
    description: "A toasted Crunch Wrap with cheesy loaded fries.",
  },
  {
    name: "Fajita Feast",
    parts: [1, 4],
    price: 1399,
    description: "A regular Chicken Fajita pizza and six Buffalo Wings.",
  },
  {
    name: "Zinger & Wings",
    parts: [0, 4],
    price: 999,
    description: "One Crunch Zinger with six tangy Buffalo Wings.",
  },
] as const;

export const items = [
  ...dishes,
  ...combos.map(
    ({ name, price, description }) =>
      [name, "Deals", price, description] as const,
  ),
] as const;

export const comboFor = (id: number) => combos[id - dishes.length];
export const comboIds = combos.map((_, index) => dishes.length + index);
export function savings(id: number, menu: import("./ordering").Product[]) {
  const { parts } = comboFor(id);
  return (
    parts.reduce<number>((sum, part) => sum + menu[part][2], 0) - menu[id][2]
  );
}

export const slug = (i: number) =>
  !items[i]
    ? "item-" + i
    : items[i][0].toLowerCase().replace(/[^a-z0-9]+/g, "-");
export const product = (i: number) => "/menu/" + slug(i);

export const photos = [
  "/burger.webp",
  "/food0.webp",
  "/food1.webp",
  "/food2.webp",
  "/food3.webp",
];
export function defaultProfile(id: number): import("./ordering").Profile {
  const [name, category] = items[id];
  return {
    name,
    category,
    image: photos[comboFor(id)?.parts[0] ?? id],
    hot: false,
    featured: id < 3,
    variants:
      id === 1
        ? [
            { name: "Regular", extra: 0 },
            { name: "Large", extra: 350 },
            { name: "Family", extra: 650 },
          ]
        : [],
    addons:
      id === 1
        ? [
            { name: "Extra cheese", extra: 150 },
            { name: "Jalapeños", extra: 70 },
            { name: "Extra chicken", extra: 200 },
          ]
        : [],
  };
}
