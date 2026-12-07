import { cn } from "@/lib/utils/cn";
import { ButtonHTMLAttributes } from "react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "accent" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg";
};

// Atom: a printed-tag button. Rests on a hard ink shadow, lifts on hover and
// sinks flat when pressed, like a real key. No glow, no gradient.
const tag = "border-[1.5px] border-edge shadow-pin-sm hover:-translate-x-px hover:-translate-y-px hover:shadow-pin active:translate-x-[3px] active:translate-y-[3px] active:shadow-none";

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
        "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-gold focus-visible:ring-offset-2",
        "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-subtle disabled:text-muted disabled:shadow-none disabled:translate-x-0 disabled:translate-y-0",
        variant === "primary" && `${tag} bg-maroon text-paper`,
        variant === "accent" && `${tag} bg-gold text-ink`,
        variant === "outline" && `${tag} bg-card text-dark hover:bg-cream`,
        variant === "danger" && `${tag} bg-danger text-white`,
        variant === "ghost" && "bg-transparent text-maroon-ink underline-offset-4 hover:bg-cream hover:underline",
        size === "sm" && "px-4 py-2 text-sm",
        size === "md" && "px-6 py-3 text-md",
        size === "lg" && "px-7 py-4 text-base",
        className
      )}
      {...props}
    />
  );
}
