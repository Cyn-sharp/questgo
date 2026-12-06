import { CheckCircle2, Pencil, Star } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

// Organism: the student's card at the top of Profile, a pinned paper ID card
// with a maroon band, the avatar hanging over it, and the edit button.
export function ProfileHero({ name, course, rating, ratingCount, photo, verified, onEdit }: {
  name: string; course: string; rating?: number; ratingCount?: number; photo?: string | null; verified: boolean; onEdit: () => void;
}) {
  const rated = rating !== undefined && ratingCount !== 0;
  return (
    <section className="relative mb-5 overflow-hidden rounded-card border border-dark/10 bg-white shadow-pin">
      <div aria-hidden className="relative h-16 bg-maroon sm:h-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_40%,rgb(201_162_39/0.28),transparent_55%)]" />
        <p className="absolute right-4 top-3 font-mono text-2xs font-bold uppercase tracking-[0.2em] text-parchment/70">CIT-U · QuestGo</p>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="-mt-10 flex flex-col gap-4 sm:-mt-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <div className="relative w-fit shrink-0">
              <Avatar name={name} src={photo} size={88} className="border-4 border-white shadow-md" />
              {verified && (
                <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-gold shadow-md">
                  <CheckCircle2 aria-hidden className="h-3.5 w-3.5 text-white" />
                </span>
              )}
            </div>

            <div className="min-w-0 sm:pb-1">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h1 className="font-display text-h2 font-extrabold leading-tight text-dark">{name}</h1>
                {verified && (
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-gold/40 bg-parchment px-2 py-0.5 text-2xs font-bold uppercase tracking-wide text-maroon">
                    <CheckCircle2 aria-hidden className="h-3 w-3" />
                    ID Verified
                  </span>
                )}
              </div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <span className="inline-flex items-center gap-1 font-bold text-dark">
                  <Star aria-hidden className="h-3.5 w-3.5 fill-gold-star text-gold-star" />
                  {rated ? <span className="font-mono">{rating.toFixed(1)}</span> : "No ratings yet"}
                  {rated && <span className="ml-0.5 font-normal text-muted">({ratingCount ?? 0})</span>}
                </span>
                <span aria-hidden className="text-subtle">•</span>
                <span className="text-muted">{course}</span>
              </p>
            </div>
          </div>

          <Button onClick={onEdit} size="sm" className="w-full shrink-0 sm:mb-1 sm:w-auto">
            <Pencil aria-hidden className="h-4 w-4" />
            Edit profile
          </Button>
        </div>
      </div>
    </section>
  );
}
