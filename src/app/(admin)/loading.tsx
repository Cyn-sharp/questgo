import { QuestGridSkeleton } from "@/components/skeletons/PageSkeletons";

// Shown while an admin page's code loads, so a click never lands on a blank screen.
export default function Loading() {
  return (
    <div className="p-4 sm:p-6">
      <QuestGridSkeleton count={3} />
    </div>
  );
}
