import { Coins, Send, Trophy } from "lucide-react";
import { Money } from "@/components/ui/Money";
import { ScrollReveal } from "@/components/ui/ScrollReveal";

// Molecule: three tally cards (completed, posted, earnings) under the hero.
export function ProfileStats({ completed, posted, earnings }: { completed: number; posted: number; earnings: number }) {
  const stats = [
    { label: "Completed", value: <span className="font-mono">{completed}</span>, icon: Trophy, color: "text-maroon-ink", bg: "bg-maroon-wash" },
    { label: "Posted", value: <span className="font-mono">{posted}</span>, icon: Send, color: "text-dark", bg: "bg-surface-2" },
    { label: "Earnings", value: <Money amount={earnings} />, icon: Coins, color: "text-gold-ink", bg: "bg-parchment" },
  ];
  return (
    <div className="mb-5 grid grid-cols-3 gap-2.5 sm:gap-4">
      {stats.map((stat, i) => {
        const Icon = stat.icon;
        return (
          <ScrollReveal key={stat.label} delayMs={i * 80} variant="scale">
            <article className="h-full rounded-card border-[1.5px] border-edge bg-card p-3 shadow-pin-sm sm:p-5">
              <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-control sm:mb-3 sm:h-10 sm:w-10 ${stat.bg}`}>
                <Icon aria-hidden className={`h-4 w-4 sm:h-5 sm:w-5 ${stat.color}`} />
              </div>
              <p className={`truncate text-h3 font-bold leading-none sm:text-h2 ${stat.color}`}>{stat.value}</p>
              <p className="mt-1.5 truncate text-2xs font-bold uppercase tracking-[0.12em] text-muted sm:mt-2">{stat.label}</p>
            </article>
          </ScrollReveal>
        );
      })}
    </div>
  );
}
