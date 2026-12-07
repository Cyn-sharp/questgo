import { cn } from "@/lib/utils/cn";
import type { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLSpanElement> & {
  tone?: "maroon" | "gold" | "ink" | "muted";
  /** Degrees of tilt, so a row of tapes looks stuck on by hand. */
  tilt?: number;
};

// Atom: a strip off a label maker, stuck on crooked. Swallowtail ends, raised
// paper-coloured letters in the typed face. Replaces pill badges and chips.
// Colours are fixed (not themed): tape looks the same on paper and in Maroon Night.
export function LabelTape({ tone = "maroon", tilt = 0, className, style, children, ...props }: Props) {
  return (
    <span
      className={cn(
        "label-tape inline-flex items-center gap-1.5 px-3.5 py-1 font-mono text-2xs font-medium uppercase leading-5 tracking-[0.1em]",
        tone === "maroon" && "bg-maroon text-paper",
        tone === "gold" && "bg-gold text-ink [text-shadow:0_1px_0_rgb(255_255_255/0.35)]",
        tone === "ink" && "bg-ink text-paper",
        tone === "muted" && "bg-[#6b625e] text-paper",
        className,
      )}
      style={{ transform: tilt ? `rotate(${tilt}deg)` : undefined, ...style }}
      {...props}
    >
      {children}
    </span>
  );
}
