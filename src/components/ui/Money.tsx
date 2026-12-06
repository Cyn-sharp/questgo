import { cn } from "@/lib/utils/cn";

type Props = {
  amount: number | string;
  className?: string;
};

// Atom: a peso amount in the mono face, digits aligned, the ₱ sign small and
// raised like a price tag. Use it for every reward, cost and total on screen.
export function Money({ amount, className }: Props) {
  const value = typeof amount === "number"
    ? amount.toLocaleString("en-PH", { maximumFractionDigits: 2 })
    : amount;
  return (
    <span className={cn("font-mono tabular-nums tracking-tight", className)}>
      <span className="peso-sign">₱</span>{value}
    </span>
  );
}
