import Reviews from "../reviews";

export const metadata = {
  title: "Customer Reviews | Cheese N Crunch",
  description: "Browse ratings and reviews for Cheese N Crunch and save your own meal notes.",
};

export default function ReviewsPage() {
  return (
    <div className="wrap menu reviews-page">
      <Reviews fullPage />
    </div>
  );
}
