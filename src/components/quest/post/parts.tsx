import type { ReactNode } from "react";
import { SECTION_TITLES } from "@/lib/quests/post-form";

// Each step appears once the one before it is filled in, then stays put so
// editing an earlier answer never makes later fields vanish under the user.
export function Reveal({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return null;
  return <div className="animate-fade-up">{children}</div>;
}

export function Section({ step, title, hint, children, className = "" }: { step: number; title: ReactNode; hint?: string; children: ReactNode; className?: string }) {
  return (
    <section className={`mb-8 ${step > 1 ? "border-t-2 border-dashed border-line pt-6" : ""} ${className}`}>
      <div className="mb-4">
        <h2 className="flex items-center gap-3 font-display text-h3 font-bold text-dark">
          <span aria-hidden="true" className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-maroon font-mono text-xs font-bold text-white">{step}</span>
          {title}
        </h2>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function FormProgress({ complete }: { complete: number }) {
  const ready = complete === 6;
  return (
    <div className="mb-8">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-dark">{ready ? "Ready to review" : `Step ${complete + 1} of 7`}</p>
        <p className="text-sm text-muted">{ready ? "Every step is complete" : SECTION_TITLES[complete]}</p>
      </div>
      <div role="progressbar" aria-label="Quest form progress" aria-valuemin={0} aria-valuemax={7} aria-valuenow={ready ? 7 : complete} className="mt-3 flex gap-1.5">
        {SECTION_TITLES.map((title, index) => (
          <span key={title} className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${index < complete || (ready && index === 6) ? "bg-maroon" : index === complete && !ready ? "bg-maroon/35" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
