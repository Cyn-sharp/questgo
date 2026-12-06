"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { Star, Info, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/auth/firebase";
import { useAuth } from "@/hooks/useAuth";
import { getQuestById } from "@/lib/db/quests";
import { submitQuestRating } from "@/lib/db/ratings";
import type { Quest } from "@/types/quest";
import { Skeleton } from "@/components/ui/Skeleton";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Button } from "@/components/ui/Button";
import { FormNotice, Textarea } from "@/components/ui/Input";
import { useToast } from "@/components/providers/FeedbackProvider";
import { CompletionStamp } from "@/components/quest/CompletionStamp";

/* ─────────────────────────────────────────────────────────
   PAGE
───────────────────────────────────────────────────────── */
export default function RateQuestPage() {
  const router = useRouter();
  const toast = useToast();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const questId = searchParams.get("id");

  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [quest, setQuest] = useState<Quest | null>(null);
  const [revieweeName, setRevieweeName] = useState("QuestGo User");
  const [revieweeId, setRevieweeId] = useState("");
  const [pageError, setPageError] = useState("");

  useEffect(() => {
    async function loadRatingContext() {
      if (!questId) {
        setPageError("This rating page is missing the quest ID.");
        return;
      }

      if (!user) return;

      try {
        const nextQuest = await getQuestById(questId);
        if (!nextQuest) {
          setPageError("This quest could not be found.");
          return;
        }

        if (nextQuest.status !== "completed") {
          setPageError("You can only rate completed quests.");
          return;
        }

        const isRequester = nextQuest.requesterId === user.uid;
        const isRunner = nextQuest.questRunnerId === user.uid;

        if (!isRequester && !isRunner) {
          setPageError("You are not allowed to rate this quest.");
          return;
        }

        const targetUserId = isRequester ? nextQuest.questRunnerId ?? "" : nextQuest.requesterId;
        if (!targetUserId) {
          setPageError("The other participant is not available for this review.");
          return;
        }

        const userRef = await getDoc(doc(db, "users", targetUserId));
        const userData = userRef.data() as { fullName?: string } | undefined;

        setQuest(nextQuest);
        setRevieweeId(targetUserId);
        setRevieweeName(userData?.fullName ?? "QuestGo User");
      } catch (error) {
        console.error("Failed to load rating context:", error);
        setPageError("Unable to load this rating request right now.");
      }
    }

    void loadRatingContext();
  }, [questId, user]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || !user || !quest || !revieweeId) return;

    setSubmitting(true);
    setPageError("");

    try {
      await submitQuestRating({
        questId: quest.id,
        reviewerId: user.uid,
        revieweeId,
        rating,
        comment,
      });

      setSubmitted(true);
      toast("Rating sent. Thanks for keeping QuestGo trustworthy.");
      setTimeout(() => {
        router.push("/requests");
      }, 1200);
    } catch (error) {
      console.error("Failed to submit rating:", error);
      setPageError(error instanceof Error ? error.message : "Unable to submit your rating.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleSkip() {
    router.push("/requests");
  }

  return (
    <div className="bg-cream min-h-full">
      <div className="page-container py-10 lg:py-14">
        <div className="flex justify-center">
          <ScrollReveal variant="scale" className="w-full max-w-lg">
            <section className="card-surface px-6 py-8 sm:px-10 sm:py-10 text-center">
              {quest && user && (
                <CompletionStamp
                  amount={quest.reward}
                  role={quest.questRunnerId === user.uid ? "runner" : "requester"}
                />
              )}

              {/* Header */}
              <h1 className="text-2xl sm:text-3xl font-extrabold text-dark mb-2">
                Rate Your Quest Experience
              </h1>
              <p className="text-sm text-muted mb-8">
                How was your experience with{" "}
                {quest || pageError ? (
                  <span className="font-bold text-dark">{revieweeName}</span>
                ) : (
                  <Skeleton className="inline-block h-4 w-28 align-middle" />
                )}?
              </p>

              {/* Interactive Star Rating */}
              <div className="flex items-center justify-center gap-2 mb-8">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverRating || rating);
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      className="p-1 transition-transform duration-200 hover:scale-125 focus:outline-none"
                      aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
                    >
                      <Star
                        className={`w-9 h-9 transition-colors duration-200 ${
                          active
                            ? "text-gold-star fill-gold-star"
                            : "text-subtle fill-transparent"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="text-left space-y-6">
                <Textarea
                  id="comment"
                  label="Review comment (optional)"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  placeholder="Tell us about your experience…"
                />

                {pageError && <FormNotice>{pageError}</FormNotice>}

                {!submitted ? (
                  <div className="space-y-2 pt-2">
                    <Button type="submit" disabled={submitting || !quest || !revieweeId} className="h-12 w-full">
                      {submitting ? "Submitting…" : "Submit rating"}
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={handleSkip} className="w-full text-muted">
                      Skip for now
                    </Button>
                  </div>
                ) : (
                  <FormNotice tone="success">
                    <span className="flex items-center justify-center gap-2 font-bold">
                      <CheckCircle2 aria-hidden className="h-4 w-4" />
                      Thank you! Rating submitted.
                    </span>
                  </FormNotice>
                )}
              </form>

              {/* Bottom Notice Banner */}
              <div className="mt-8 flex items-start gap-2.5 rounded-control border border-dashed border-gold/40 bg-parchment/40 p-3.5 text-left">
                <Info aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-gold-ink" />
                <p className="text-xs leading-relaxed text-gold-ink">
                  Your rating helps build trust between students in the QuestGo
                  community.
                </p>
              </div>
            </section>
          </ScrollReveal>
        </div>
      </div>
    </div>
  );
}