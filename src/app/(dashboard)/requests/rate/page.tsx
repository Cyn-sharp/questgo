"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { Star, Info, CheckCircle2 } from "lucide-react";
import { db } from "@/lib/auth/firebase";
import { useAuth } from "@/hooks/useAuth";
import { getQuestById } from "@/lib/db/quests";
import { submitQuestRating } from "@/lib/db/ratings";
import type { Quest } from "@/types/quest";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/providers/FeedbackProvider";
import { CompletionStamp } from "@/components/quest/CompletionStamp";

/* ─────────────────────────────────────────────────────────
   SCROLL REVEAL
───────────────────────────────────────────────────────── */
function ScrollReveal({
  children,
  className = "",
  delayMs = 0,
  variant = "fade-up" as "fade-up" | "scale",
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "fade-up" | "scale";
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          observer.unobserve(el);
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`${variant === "scale" ? "reveal-scale" : "reveal"} ${className}`}
      style={{ ["--reveal-delay" as string]: `${delayMs}ms` }}
    >
      {children}
    </div>
  );
}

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
                <div>
                  <label
                    htmlFor="comment"
                    className="block text-sm font-semibold text-dark mb-2"
                  >
                    Review Comment (Optional)
                  </label>
                  <textarea
                    id="comment"
                    rows={4}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Tell us about your experience..."
                    className="
                      w-full rounded-2xl border border-field bg-cream/60
                      p-4 text-sm text-dark placeholder:text-muted/80
                      outline-none transition-surface duration-300 resize-y min-h-[110px]
                      focus:border-gold focus:ring-2 focus:ring-gold/20
                      focus:bg-white
                    "
                  />
                </div>

                {pageError && (
                  <div className="rounded-xl border border-[#f1c0c0] bg-danger-bg p-3 text-sm text-danger">
                    {pageError}
                  </div>
                )}

                {!submitted ? (
                  <div className="space-y-3 pt-2">
                    <button
                      type="submit"
                      disabled={submitting || !quest || !revieweeId}
                      className="btn-primary w-full justify-center py-3.5 text-md font-bold"
                    >
                      {submitting ? "Submitting..." : "Submit Rating"}
                    </button>

                    <div className="text-center">
                      <button
                        type="button"
                        onClick={handleSkip}
                        className="
                          px-4 py-1.5 rounded-full border border-border bg-white
                          text-xs font-semibold text-muted
                          hover:border-maroon hover:text-maroon
                          transition-surface duration-300
                        "
                      >
                        Skip
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="rounded-xl bg-success-bg border border-green-200 p-4 text-center">
                    <div className="flex items-center justify-center gap-2 text-green-800 font-bold text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      Thank you! Rating submitted.
                    </div>
                  </div>
                )}
              </form>

              {/* Bottom Notice Banner */}
              <div className="mt-8 rounded-xl border border-[#f0e0a8] bg-cream p-3.5 text-left flex items-start gap-2.5">
                <Info className="w-4 h-4 text-gold-deep shrink-0 mt-0.5" />
                <p className="text-xs text-gold-deep leading-relaxed">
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