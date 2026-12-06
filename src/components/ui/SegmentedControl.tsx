import { cn } from "@/lib/utils/cn";

type Option<T extends string> = { value: T; label: string; count?: number };

// Molecule: a compact switch between a few views, for use on the paper background.
export function SegmentedControl<T extends string>({ label, options, value, onChange, className }: {
  label: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("inline-flex max-w-full overflow-x-auto rounded-xl border-[1.5px] border-dark bg-card p-1 scrollbar-hide", className)}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-ui font-semibold transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
              selected ? "bg-maroon text-cream" : "text-dark hover:bg-cream",
            )}
          >
            {option.label}
            {option.count !== undefined && (
              <span className={cn("min-w-5 rounded-full px-1.5 text-center text-xs font-bold tabular-nums leading-5",
                selected ? "bg-gold text-dark" : "bg-cream text-muted")}>
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
