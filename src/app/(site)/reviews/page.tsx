import type { Metadata } from "next";
import { getAllApprovedReviews } from "@/lib/store";
import { StoreReviewsSection } from "@/components/StoreReviewsSection";

export const metadata: Metadata = { title: "Customer Reviews" };

export default async function ReviewsPage() {
  const reviews = await getAllApprovedReviews(60);
  return (
    <div className="py-4">
      <StoreReviewsSection reviews={reviews} showForm />
    </div>
  );
}
