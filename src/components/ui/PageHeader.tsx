import { cn } from "@/lib/utils/cn";

// Molecule: the title block at the top of each page on the paper background.
export function PageHeader({ eyebrow, title, description, actions, className }: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8", className)}>
      <div className="min-w-0 max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-maroon-ink">{eyebrow}</p>}
        <h1 className="font-display text-h2 font-black leading-[1.05] tracking-[-0.03em] text-dark sm:text-h1">{title}</h1>
        {description && <p className="mt-2 text-sm leading-relaxed text-muted sm:text-md">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </header>
  );
}
