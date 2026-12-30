// Use catalog IDs in sales order when confirmed sales figures are available.
export const bestSellers: number[] = [];
// Only include customer quotes approved for publication.
export const reviews: { name: string; quote: string; stars: number }[] = [];

export const sampleReviews = [
  { name: "Ayesha K.", stars: 5, quote: "The pickles and spicy mayo made the Crunch Zinger my favourite. I’d order it again." },
  { name: "Hamza R.", stars: 4, quote: "Loved the jalapeños on the loaded fries. Next time I’m getting my own portion!" },
  { name: "Sara A.", stars: 5, quote: "We picked thin crust and extra cheese for the Chicken Fajita. Even the last slice disappeared." },
];
