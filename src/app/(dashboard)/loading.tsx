import { QuestGridSkeleton } from "@/components/skeletons/PageSkeletons";

// Shown while a dashboard page's code loads, before the page's own skeleton takes over.
export default function Loading() {
  return (
    <div className="page-container py-8">
      <QuestGridSkeleton count={3} />
    </div>
  );
}
