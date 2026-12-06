import { cn } from "@/lib/utils/cn";
import { HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLSpanElement> & {
  tone?: "gold" | "maroon" | "muted";
};

// Atom: a small printed label, like a tag stapled to a notice.
export function Badge({ className, tone = "gold", ...props }: Props) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-2xs font-bold uppercase tracking-[0.08em]",
        tone === "gold" && "border-gold/40 bg-parchment text-gold-ink",
        tone === "maroon" && "border-maroon/20 bg-maroon-wash text-maroon",
        tone === "muted" && "border-line bg-surface-2 text-muted",
        className
      )}
      {...props}
    />
  );
}
