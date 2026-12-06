import { cn } from "@/lib/utils/cn";
import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
};

// Atom: a printed-tag button. On hover it lifts off the board with a hard
// offset shadow; pressing pushes it back flat. No glow, no gradient.
export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: Props) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-control font-semibold",
        "transition-[transform,box-shadow,background-color,color] duration-150",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-subtle disabled:text-muted disabled:shadow-none disabled:translate-0",
        variant === "primary" &&
          "border-[1.5px] border-maroon-deep bg-maroon text-white hover:-translate-x-px hover:-translate-y-px hover:shadow-pin-sm active:translate-0 active:shadow-none",
        variant === "outline" &&
          "border-[1.5px] border-maroon bg-white text-maroon hover:-translate-x-px hover:-translate-y-px hover:bg-cream hover:shadow-pin-sm active:translate-0 active:shadow-none",
        variant === "ghost" && "bg-transparent text-maroon hover:bg-cream",
        size === "sm" && "px-4 py-2 text-sm",
        size === "md" && "px-6 py-3 text-md",
        size === "lg" && "px-7 py-4 text-base",
        className
      )}
      {...props}
    />
  );
}
