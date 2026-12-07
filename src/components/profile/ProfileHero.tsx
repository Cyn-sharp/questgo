import { LabelTape } from "@/components/ui/LabelTape";
import { CheckCircle2, Pencil, Star } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";

// Organism: the student's card at the top of Profile, a pinned paper ID card
// with a maroon band, the avatar hanging over it, and the edit button.
type RoleScore = { average?: number | null; count?: number };

export function ProfileHero({ name, course, rating, ratingCount, asRunner, asRequester, photo, verified, onEdit }: {
  name: string; course: string; rating?: number; ratingCount?: number; asRunner?: RoleScore; asRequester?: RoleScore;
  photo?: string | null; verified: boolean; onEdit: () => void;
}) {
  const rated = rating !== undefined && ratingCount !== 0;
  return (
    <section className="relative mb-5 overflow-hidden rounded-card border-[1.5px] border-edge bg-card shadow-pin">
      <div aria-hidden className="relative h-16 bg-maroon sm:h-20">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_40%,rgb(201_162_39/0.28),transparent_55%)]" />
        <p className="absolute right-4 top-3 font-mono text-2xs font-bold uppercase tracking-[0.2em] text-vellum/70">CIT-U · QuestGo</p>
      </div>

      <div className="px-5 pb-5 sm:px-6 sm:pb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-start sm:gap-4">
            <div className="relative -mt-11 w-fit shrink-0">
              <Avatar name={name} src={photo} size={88} className="border-4 border-white shadow-md" />
              {verified && (
                <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-[3px] border-white bg-gold shadow-md">
                  <CheckCircle2 aria-hidden className="h-3.5 w-3.5 text-white" />
                </span>
              )}
            </div>

            <div className="min-w-0 sm:pt-3">
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <h1 className="font-display text-h2 font-extrabold leading-tight text-dark">{name}</h1>
                {verified && (
                  <LabelTape tone="gold" tilt={-1.5} className="shrink-0">
                    <CheckCircle2 aria-hidden className="h-3 w-3" />
                    ID Verified
                  </LabelTape>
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
              <dl className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs">
                <RoleLine label="As runner" score={asRunner} />
                <RoleLine label="As requester" score={asRequester} />
              </dl>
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

function RoleLine({ label, score }: { label: string; score?: RoleScore }) {
  const rated = Boolean(score?.average && score.count);
  return (
    <div className="flex items-baseline gap-1.5">
      <dt className="text-muted">{label}</dt>
      <dd className="font-bold text-dark">
        {rated ? <><span className="font-mono">{score!.average!.toFixed(1)}</span><span className="ml-0.5 font-normal text-muted">({score!.count})</span></> : <span className="font-normal text-subtle">not rated yet</span>}
      </dd>
    </div>
  );
}
