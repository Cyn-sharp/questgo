"use client";

import { holdQuestMorph } from "@/lib/quest-morph";
import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, m } from "framer-motion";
import {
  Search,
  Clock,
  MapPin,
  Navigation,
  Calendar,
  Star,
  CheckCircle2,
} from "lucide-react";
import { fundingSummary, money } from "@/lib/quests/funding";
import { getQuestExpirationMillis } from "@/lib/db/quests";
import { useAvailableQuests, useQuestClock } from "@/hooks/useQuests";
import { PageHeader } from "@/components/ui/PageHeader";
import type { Quest as FirestoreQuest } from "@/types/quest";
import { formatRating } from "@/lib/quests/ratings";
import { QuestGridSkeleton } from "@/components/skeletons/PageSkeletons";
import { useMinimumLoading } from "@/hooks/useMinimumLoading";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { Money } from "@/components/ui/Money";
import { MascotEmpty } from "@/components/ui/MascotEmpty";
import { QuestMorph } from "@/components/ui/QuestMorph";
import { LabelTape } from "@/components/ui/LabelTape";

/* ─────────────────────────────────────────────────────────
   SCROLL REVEAL UTILITY
───────────────────────────────────────────────────────── */
/* ─────────────────────────────────────────────────────────
  TYPES & DISPLAY DATA
───────────────────────────────────────────────────────── */
type Category = "All" | "Printing" | "Pickup" | "Delivery" | "Shopping" | "Other";

type Quest = {
  id: string;
  expiresAt: number;
  category: Exclude<Category, "All">;
  timeLeft: string;
  title: string;
  description: string;
  price: string;
  location: string;
  distance: string;
  time: string;
  rating: string;
  upfront: number | null;
  fundingLabel: string;
};

const CATEGORIES: Category[] = [
  "All",
  "Printing",
  "Pickup",
  "Delivery",
  "Shopping",
  "Other",
];

function formatTimeLeft(expiresAt: number): string {
  const remainingSeconds = Math.max(0, Math.floor((expiresAt - Date.now()) / 1000));
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function formatPreferredTime(value: string): string {
  return value || "Time: agree in Messenger";
}

function toDisplayQuest(quest: FirestoreQuest): Quest | null {
  const expiresAt = getQuestExpirationMillis(quest);
  if (quest.status !== "available" || expiresAt === null || expiresAt <= Date.now()) {
    return null;
  }

  return {
    id: quest.id,
    expiresAt,
    category: CATEGORIES.includes(quest.category as Category)
      ? (quest.category as Exclude<Category, "All">)
      : "Other",
    timeLeft: formatTimeLeft(expiresAt),
    title: quest.title,
    description: quest.description,
    price: String(quest.reward),
    location: quest.location,
    distance: "On campus",
    time: formatPreferredTime(quest.preferredTime),
    rating: formatRating(quest.requesterRating, quest.requesterRatingCount),
    upfront: fundingSummary(quest).upfront,
    fundingLabel: fundingSummary(quest).label,
  };
}

/* ─────────────────────────────────────────────────────────
   QUEST CARD COMPONENT
───────────────────────────────────────────────────────── */
function QuestCard({ quest }: { quest: Quest }) {
  return (
    <QuestMorph id={quest.id}>
    <article
      className="group ticket h-full flex flex-col"
    >
      <div className="relative z-[1] flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-3 sm:mb-4">
          <span
            className="bg-maroon-wash text-maroon-ink text-xs sm:text-xs font-bold px-2.5 py-1 rounded-md tracking-wide uppercase"
          >
            {quest.category}
          </span>
          <div
            className="flex items-center text-maroon-ink text-xs sm:text-sm font-semibold gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{quest.timeLeft}</span>
          </div>
        </div>

        {/* Title & Description */}
        <h3 className="text-base sm:text-lg font-bold text-dark mb-1.5">
          {quest.title}
        </h3>
        <p className="text-xs sm:text-sm text-muted leading-relaxed mb-4 line-clamp-2">
          {quest.description}
        </p>

        {/* Price */}
        <div className="flex items-end gap-2 mb-4 sm:mb-5">
          <span className="text-2xl sm:text-3xl font-extrabold text-gold-ink"><Money amount={quest.price} /></span>
          <span className="text-xs sm:text-xs text-muted mb-1 font-medium">
            Runner earnings
          </span>
        </div>

        <p className="mb-4 text-sm text-maroon-ink">{quest.fundingLabel}<br />{quest.upfront === null ? "Upfront cost not recorded" : quest.upfront === 0 ? "₱0 upfront — earn without advancing money" : "Advance up to " + money(quest.upfront)}</p>
        {/* Location & Details */}
        <div className="flex flex-col gap-2 text-xs sm:text-xs text-muted mb-4 sm:mb-5 flex-grow">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-muted/80" />
            <span className="truncate">{quest.location}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 shrink-0 text-muted/80" />
              {quest.distance}
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-muted/80" />
              {quest.time}
            </div>
          </div>
          <div className="flex items-center justify-end gap-1 text-dark font-bold text-xs sm:text-sm pt-1">
            <span className="sr-only">Requester rating</span><Star aria-hidden className="w-3.5 h-3.5 text-gold-star fill-gold-star" />
            {quest.rating}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-3 sm:pt-4 perforation">
          <LabelTape tone="gold" tilt={-1.5}>
            <CheckCircle2 className="w-3 h-3" />
            CIT-U verified
          </LabelTape>
          <Link
            href={`/quests/viewquest?id=${encodeURIComponent(quest.id)}`}
            onClick={() => holdQuestMorph(quest.id)}
            className="inline-flex min-h-11 items-center bg-maroon text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 rounded-lg transition-surface duration-300 active:scale-95"
          >
            View Quest
          </Link>
        </div>
      </div>
    </article>
    </QuestMorph>
  );
}

/* ─────────────────────────────────────────────────────────
   MAIN MARKETPLACE COMPONENT
───────────────────────────────────────────────────────── */
export function QuestsMarketplace() {
  const [query, setQuery] = useState("");
  const [zeroUpfront, setZeroUpfront] = useState(false);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const { records, isLoading: dataLoading, hasError, retry: loadQuests } = useAvailableQuests();
  const isLoading = useMinimumLoading(dataLoading) && !hasError;
  const now = useQuestClock();
  const quests = useMemo(() => records.filter((quest) => (getQuestExpirationMillis(quest) ?? 0) > now).map(toDisplayQuest).filter((quest): quest is Quest => quest !== null), [records, now]);

  const filteredQuests = useMemo(() => {
    const q = query.trim().toLowerCase();

    return quests.filter((quest) => {
      const matchesCategory =
        activeCategory === "All" || quest.category === activeCategory;

      const matchesQuery =
        !q ||
        quest.title.toLowerCase().includes(q) ||
        quest.description.toLowerCase().includes(q) ||
        quest.category.toLowerCase().includes(q) ||
        quest.location.toLowerCase().includes(q);

      return matchesCategory && matchesQuery && (!zeroUpfront || quest.upfront === 0);
    });
  }, [query, activeCategory, quests, zeroUpfront]);

  return (
    <div className="bg-transparent min-h-full">
      <div className="page-container py-6 sm:py-10 lg:py-12">
        {/* Title Header */}
        <ScrollReveal>
          <PageHeader
            eyebrow="Find a quest"
            title="Find Quests"
            description="Browse and claim quick tasks posted by other Wildcats. Quests stay open for 30 minutes."
          />
        </ScrollReveal>

        {/* Search & Category Filter Card */}
        <ScrollReveal delayMs={80}>
          <div className="rounded-card border-[1.5px] border-edge bg-card p-4 sm:p-5 mb-6 sm:mb-8 shadow-pin">
            {/* Search Input */}
            <div className="relative mb-4">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted/80" />
              <input
                type="search"
                aria-label="Search quests"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search quests, categories, or tasks..."
                className="w-full rounded-full border border-field bg-cream pl-12 pr-4 py-3 text-sm text-dark placeholder:text-muted/80 outline-none transition-surface duration-300 focus:border-gold focus:ring-2 focus:ring-gold/25"
              />
            </div>

            <label className="mb-4 flex min-h-11 cursor-pointer items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 shrink-0 accent-maroon" checked={zeroUpfront} onChange={(event) => setZeroUpfront(event.target.checked)} />₱0 upfront — no abono needed</label>
            {/* Category Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(cat)}
                    className={`px-4 min-h-11 rounded-full text-xs sm:text-sm font-semibold transition-surface duration-300 active:scale-95 ${ isActive ? "bg-maroon text-white border-[1.5px] border-edge shadow-pin-sm" : "bg-card text-muted border border-border hover:border-maroon hover:text-maroon-ink" }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Quest Grid */}
        {isLoading ? (
          <QuestGridSkeleton count={6} withDescription />
        ) : hasError ? (
          <div className="rounded-card border-[1.5px] border-edge bg-card p-10 text-center shadow-pin">
            <p className="text-base sm:text-lg font-bold text-dark mb-2">
              Unable to load quests right now.
            </p>
            <p className="text-sm text-muted mb-5">Please try again.</p>
            <button
              type="button"
              onClick={() => void loadQuests()}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-maroon hover:bg-maroon-dark text-white text-sm font-bold active:scale-95 transition-surface border-[1.5px] border-edge shadow-pin-sm"
            >
              Try again
            </button>
          </div>
        ) : filteredQuests.length > 0 ? (
          // Filtering reshuffles the board: cards that stay slide to their new
          // places, removed ones fold away, new ones drop in. Transform-only.
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {filteredQuests.map((quest, i) => (
                <m.div
                  key={quest.id}
                  layout
                  initial={{ opacity: 0, scale: 0.94, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
                  transition={{ type: "spring", stiffness: 380, damping: 32, delay: Math.min(i, 8) * 0.03 }}
                  className="h-full"
                >
                  <ScrollReveal delayMs={i * 65} variant="scale" className="h-full">
                    <QuestCard quest={quest} />
                  </ScrollReveal>
                </m.div>
              ))}
            </AnimatePresence>
          </div>
        ) : (
          <ScrollReveal>
            <div className="card-surface p-6 sm:p-8">
              <MascotEmpty
                pose="think"
                title="No quests on the board right now"
                description="New quests stay up for 30 minutes. Check back soon, or widen your filters."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("");
                      setZeroUpfront(false);
                      setActiveCategory("All");
                    }}
                    className="btn-primary"
                  >
                    Clear filters
                  </button>
                }
              />
            </div>
          </ScrollReveal>
        )}
      </div>
    </div>
  );
}

export default QuestsMarketplace;