"use client";

import { QuestDetailSkeleton, QuestGridSkeleton } from "@/components/skeletons/PageSkeletons";
import { pendingQuestMorph } from "@/lib/quest-morph";

// Shown while a dashboard page's code loads, before the page's own skeleton takes over.
// When a quest card was just clicked, it is that quest's page shell instead, with the
// card's view-transition name, so the card morphs open at once.
export default function Loading() {
  const morphId = pendingQuestMorph();
  if (morphId) return <QuestDetailSkeleton morphId={morphId} />;
  return (
    <div className="page-container py-8">
      <QuestGridSkeleton count={3} />
    </div>
  );
}
