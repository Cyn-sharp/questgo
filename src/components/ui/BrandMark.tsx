import { cn } from "@/lib/utils/cn";

// The QuestGo pin: a pushpin seen from above. The ring is the Q, the needle is
// its tail. "paper" is the outlined, shadowed version for light surfaces;
// "maroon" is the flat version for the maroon header.
export function PinMark({ size = 36, tone = "maroon", className }: { size?: number; tone?: "maroon" | "paper"; className?: string }) {
  const paper = tone === "paper";
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" className={cn("shrink-0", className)}>
      {paper ? (
        <>
          <g transform="translate(6 6)" stroke="#1b1416" strokeLinecap="round" fill="none" strokeWidth="18">
            <circle cx="50" cy="50" r="30" />
            <polygon points="72,79 79,72 102,102" strokeWidth="11" strokeLinejoin="round" />
          </g>
          <g stroke="#1b1416" strokeLinecap="round" fill="none" strokeWidth="18">
            <circle cx="50" cy="50" r="30" />
            <polygon points="72,79 79,72 102,102" strokeWidth="11" strokeLinejoin="round" />
          </g>
          <circle cx="50" cy="50" r="30" fill="none" stroke="#7a1f32" strokeWidth="13" />
          <polygon points="72,79 79,72 102,102" fill="#e0b33a" stroke="#e0b33a" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="10" fill="#1b1416" />
          <circle cx="50" cy="50" r="7" fill="#e0b33a" />
          <path d="M21.8 39.7 A30 30 0 0 1 39.7 21.8" fill="none" stroke="#f7f1e4" strokeWidth="3.2" strokeLinecap="round" opacity=".55" />
        </>
      ) : (
        <>
          <g transform="translate(6 6)" opacity=".55" stroke="#2a0a13" strokeLinecap="round" fill="none" strokeWidth="13">
            <circle cx="50" cy="50" r="30" />
            <polygon points="72,79 79,72 102,102" fill="#2a0a13" strokeWidth="4" strokeLinejoin="round" />
          </g>
          <circle cx="50" cy="50" r="30" fill="none" stroke="#f7f1e4" strokeWidth="13" />
          <polygon points="72,79 79,72 102,102" fill="#e0b33a" stroke="#e0b33a" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="50" cy="50" r="7" fill="#e0b33a" />
          <path d="M21.8 39.7 A30 30 0 0 1 39.7 21.8" fill="none" stroke="#7a1f32" strokeWidth="3.2" strokeLinecap="round" opacity=".3" />
        </>
      )}
    </svg>
  );
}

// The wordmark: a narrow heavy lowercase "questg" whose final "o" is a check ring.
export function Wordmark({ tone = "maroon", className }: { tone?: "maroon" | "paper"; className?: string }) {
  const paper = tone === "paper";
  return (
    <span
      className={cn("inline-flex items-center font-display text-[1.65rem] font-extrabold leading-none tracking-[-0.045em]", paper ? "text-dark" : "text-cream", className)}
      style={{ fontVariationSettings: "'wdth' 85" }}
    >
      questg
      <svg viewBox="0 0 40 40" className="ml-[0.03em] h-[0.8em] w-[0.8em]" fill="none" aria-hidden="true">
        <circle cx="20" cy="20" r="15" stroke={paper ? "#c99a1e" : "#e0b33a"} strokeWidth="7.5" />
        <polyline points="12.5,21 18,26.5 27.5,13.5" stroke={paper ? "#7a1f32" : "#f7f1e4"} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">QuestGo</span>
    </span>
  );
}

// Atom: the QuestGo pin and wordmark used in every header.
export function BrandMark({ subtitle = true, tone = "maroon", className }: { subtitle?: boolean; tone?: "maroon" | "paper"; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PinMark size={38} tone={tone} />
      <span className="flex flex-col leading-none">
        <Wordmark tone={tone} />
        {subtitle && (
          <span className="mt-1 hidden font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] text-gold-bright min-[400px]:block">CIT-U Campus</span>
        )}
      </span>
    </span>
  );
}
