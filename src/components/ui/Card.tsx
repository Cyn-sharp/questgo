import { cn } from "@/lib/utils/cn";
import { HTMLAttributes } from "react";

// Atom: a paper note pinned to the board. Flat white, thin ink border and a
// hard offset shadow instead of a soft blur.
export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-card border border-dark/15 bg-white shadow-pin",
        className
      )}
      {...props}
    />
  );
}
