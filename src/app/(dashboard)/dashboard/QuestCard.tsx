import { holdQuestMorph } from "@/lib/quest-morph";
import { QuestMorph } from "@/components/ui/QuestMorph";
import Link from "next/link";
import { Money } from "@/components/ui/Money";
import {
  Clock,
  MapPin,
  Navigation,
  Calendar,
  Star,
  CheckCircle2,
} from "lucide-react";

interface QuestCardProps {
  id?: string | number;
  category: string;
  timeLeft: string;
  title: string;
  price: string;
  location: string;
  distance: string;
  time: string;
  rating: string;
}

export default function QuestCard({
  id = 1,
  category,
  timeLeft,
  title,
  price,
  location,
  distance,
  time,
  rating,
}: QuestCardProps) {
  return (
    <QuestMorph id={String(id)}>
    <article
      className="group ticket h-full flex flex-col"
    >
      <div className="relative z-[1] flex flex-col h-full">
        {/* Header */}
        <div className="flex justify-between items-center mb-3 sm:mb-4">
          <span
            className="bg-maroon-wash text-maroon-ink text-xs sm:text-xs font-bold px-2 sm:px-2.5 py-1 rounded-md tracking-wide uppercase"
          >
            {category}
          </span>
          <div
            className="flex items-center text-maroon-ink text-xs sm:text-sm font-semibold gap-1.5"
          >
            <Clock className="w-3.5 h-3.5" />
            <span className="font-mono tabular-nums">{timeLeft}</span>
          </div>
        </div>

        {/* Title & Price */}
        <h3 className="text-base sm:text-lg font-bold text-dark mb-2">
          {title}
        </h3>
        <div className="flex items-end gap-2 mb-4 sm:mb-5">
          <span className="text-2xl sm:text-3xl font-extrabold text-gold-ink">
            <Money amount={price} />
          </span>
          <span className="text-xs sm:text-xs text-muted mb-1 font-medium">
            Cash on Delivery
          </span>
        </div>

        {/* Meta */}
        <div className="flex flex-col gap-2 sm:gap-2.5 text-xs sm:text-xs text-muted mb-4 sm:mb-5 flex-grow">
          <div className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-muted/80" />
            <span className="truncate">{location}</span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <Navigation className="w-3.5 h-3.5 shrink-0 text-muted/80" />
              {distance}
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 shrink-0 text-muted/80" />
              {time}
            </div>
          </div>
          <div className="flex items-center justify-end gap-1 text-dark font-bold text-xs sm:text-sm pt-1">
            <span className="sr-only">Requester rating</span><Star aria-hidden className="w-3.5 h-3.5 text-gold-star fill-gold-star" />
            {rating}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between gap-2 mt-auto pt-3 sm:pt-4 perforation">
          <span
            className="inline-flex items-center gap-1 rounded-full bg-parchment text-maroon-ink px-2 py-1 text-xs sm:text-xs font-bold tracking-wide"
          >
            <CheckCircle2 className="w-3 h-3" />
            <span className="hidden sm:inline">CIT-U VERIFIED</span>
            <span className="sm:hidden">VERIFIED</span>
          </span>
          <Link
            href={`/quests/viewquest?id=${encodeURIComponent(id)}`}
            onClick={() => holdQuestMorph(String(id))}
            className="bg-maroon text-white text-xs sm:text-sm font-semibold px-3 sm:px-4 py-2 rounded-lg transition-surface duration-300 active:scale-95 hover:shadow-md"
          >
            View Quest
          </Link>
        </div>
      </div>
    </article>
    </QuestMorph>
  );
}