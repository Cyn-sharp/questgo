import type { ReactNode } from "react";

// Each block appears once the one before it is filled in, then stays put so
// editing an earlier answer never makes later fields vanish under the user.
export function Reveal({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return null;
  return <div className="animate-fade-up">{children}</div>;
}

// One block of the form: a plain heading and its fields. No step numbers, no progress bar.
export function Section({ title, hint, children, divider = true }: { title: ReactNode; hint?: string; children: ReactNode; divider?: boolean }) {
  return (
    <section className={`mb-8 ${divider ? "border-t-2 border-dashed border-line pt-6" : ""}`}>
      <div className="mb-4">
        <h2 className="font-display text-h3 font-bold text-dark">{title}</h2>
        {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

// Optional extras live behind one quiet line, so the main form stays short.
export function MoreOptions({ children }: { children: ReactNode }) {
  return (
    <details className="group mb-8 rounded-control border border-line bg-cream/60 open:bg-card">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold text-dark [&::-webkit-details-marker]:hidden">
        <span>More options <span className="font-normal text-muted">· meet-up time, who pays for purchases</span></span>
        <span aria-hidden className="text-maroon-ink transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="space-y-4 border-t border-line p-4">{children}</div>
    </details>
  );
}
